interface RedditToken {
  access_token: string;
  expires_at: number;
}

let cachedToken: RedditToken | null = null;

async function getRedditToken(): Promise<string> {
  if (cachedToken && cachedToken.expires_at > Date.now()) {
    return cachedToken.access_token;
  }

  const creds = Buffer.from(
    `${process.env.REDDIT_CLIENT_ID}:${process.env.REDDIT_CLIENT_SECRET}`
  ).toString("base64");

  const res = await fetch("https://www.reddit.com/api/v1/access_token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${creds}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": process.env.REDDIT_USER_AGENT ?? "workdrift/0.1",
    },
    body: new URLSearchParams({
      grant_type: "password",
      username: process.env.REDDIT_USERNAME ?? "",
      password: process.env.REDDIT_PASSWORD ?? "",
    }),
  });

  if (!res.ok) throw new Error(`Reddit auth failed: ${res.status} ${await res.text()}`);

  const data = await res.json();
  cachedToken = { access_token: data.access_token, expires_at: Date.now() + data.expires_in * 1000 - 30_000 };
  return cachedToken.access_token;
}

export interface RedditPost {
  id: string;
  subreddit: string;
  title: string;
  body: string;
  url: string;
  permalink: string;
}

export async function fetchSubredditNewPosts(subreddit: string, limit = 25): Promise<RedditPost[]> {
  const token = await getRedditToken();
  const res = await fetch(
    `https://oauth.reddit.com/r/${subreddit}/new?limit=${limit}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "User-Agent": process.env.REDDIT_USER_AGENT ?? "workdrift/0.1",
      },
    }
  );

  if (!res.ok) throw new Error(`Reddit fetch failed: ${res.status} ${await res.text()}`);

  interface RedditChild {
    data: {
      id: string;
      subreddit: string;
      title: string;
      selftext?: string;
      url: string;
      permalink: string;
    };
  }
  const data: { data?: { children?: RedditChild[] } } = await res.json();
  return (data.data?.children ?? []).map((c) => ({
    id: c.data.id,
    subreddit: c.data.subreddit,
    title: c.data.title,
    body: c.data.selftext ?? "",
    url: c.data.url,
    permalink: `https://reddit.com${c.data.permalink}`,
  }));
}

export async function postRedditComment(postId: string, text: string): Promise<void> {
  const token = await getRedditToken();
  const res = await fetch("https://oauth.reddit.com/api/comment", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": process.env.REDDIT_USER_AGENT ?? "workdrift/0.1",
    },
    body: new URLSearchParams({ thing_id: postId, text }),
  });

  if (!res.ok) throw new Error(`Reddit comment failed: ${res.status} ${await res.text()}`);
}
