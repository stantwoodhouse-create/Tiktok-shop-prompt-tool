"""Deploys a generated static site folder to Vercel via the Deployments API.

https://vercel.com/docs/rest-api/endpoints/deployments
"""
import hashlib
import os

import requests

VERCEL_API = "https://api.vercel.com"


def _file_payload(path: str):
    with open(path, "rb") as f:
        data = f.read()
    return data, hashlib.sha1(data).hexdigest()


def deploy_site(site_dir: str, project_name: str):
    token = os.environ.get("VERCEL_TOKEN")
    if not token:
        raise RuntimeError("VERCEL_TOKEN is not set in the environment.")

    team_id = os.environ.get("VERCEL_TEAM_ID") or None
    headers = {"Authorization": f"Bearer {token}"}

    files = []
    for filename in os.listdir(site_dir):
        full_path = os.path.join(site_dir, filename)
        if not os.path.isfile(full_path):
            continue
        data, sha = _file_payload(full_path)

        upload_resp = requests.post(
            f"{VERCEL_API}/v2/files",
            headers={**headers, "Content-Length": str(len(data))},
            params={"teamId": team_id} if team_id else None,
            data=data,
        )
        upload_resp.raise_for_status()

        files.append({"file": filename, "sha": sha, "size": len(data)})

    deployment_resp = requests.post(
        f"{VERCEL_API}/v13/deployments",
        headers=headers,
        params={"teamId": team_id} if team_id else None,
        json={
            "name": project_name,
            "files": files,
            "target": "production",
            "projectSettings": {"framework": None},
        },
    )
    deployment_resp.raise_for_status()
    data = deployment_resp.json()
    url = data.get("url")
    return f"https://{url}" if url else None
