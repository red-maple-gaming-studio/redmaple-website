# Setting up the devlog admin

You do these steps yourself, once. They take a Cloudflare account, a Google account at neoprototype.ca and a GitHub account that may change `red-maple-gaming-studio/redmaple-website`.

**Never paste the GitHub token or the Google client secret in a chat, an email or a file.** Each goes only into the place named below.

## The address

`neoprototype.ca` uses Google Cloud DNS, not Cloudflare. On Cloudflare's free plan, a Worker can only use an address whose domain has its DNS at Cloudflare. So there are two choices:

| | Address | What it takes |
|---|---|---|
| **A. Start here** | `https://redmaple-devlog-admin.<your-name>.workers.dev` | Nothing more. Free, and the DNS stays as it is. |
| **B. Later, if you want** | `https://admin.redmaple.neoprototype.ca` | Move the DNS of all of `neoprototype.ca` to Cloudflare. Every record has to be copied first, the email (MX) records above all, or email stops. |

The steps below are for A. The last section has the changes for B.

## 1. Cloudflare

1. Make a free account at <https://dash.cloudflare.com>.
2. Open **Zero Trust** and choose a team name, for example `redmaple`. Your team address is then `redmaple.cloudflareaccess.com`.
3. Choose the **Free** plan. Cloudflare asks for a payment card, but does not charge for this plan.

## 2. Put the Worker online

It lets nobody in until step 4 is done. You need [Node.js](https://nodejs.org) and a copy of this repository. In a terminal, in the `worker` folder:

```
npm install
npx wrangler login
npx wrangler deploy
```

Write down the address it prints. Open it: it should say "You are not signed in."

## 3. Sign-in with Google

1. At <https://console.cloud.google.com>, make a project, for example "Red Maple admin".
2. Open **Google Auth Platform** and fill in the app name and your email. For **Audience**, choose **Internal** if Google offers it: then only neoprototype.ca accounts can use it. If not, choose **External**; the rule in step 4 still keeps others out.
3. Under **Clients**, create a client of the type **Web application**, with your own team name in both addresses:
   - Authorized JavaScript origin: `https://<team>.cloudflareaccess.com`
   - Authorized redirect URI: `https://<team>.cloudflareaccess.com/cdn-cgi/access/callback`
4. In Cloudflare **Zero Trust > Integrations > Identity providers**, add **Google**. Paste the client ID and the client secret there. Save, then press **Test**.

## 4. Who may come in

1. In **Zero Trust > Access controls > Applications**, add a **Self-hosted** application.
2. Name: `Devlog admin`. Public hostname: the address from step 2, without `https://` and with no path, so that it covers every page.
3. Add a policy: action **Allow**, rule **Include > Emails ending in** `@neoprototype.ca`.
4. Login methods: turn on **Google** only.
5. Save. Open the application again and copy its **Application Audience (AUD) Tag**, under Additional settings.
6. In `worker/wrangler.toml`, fill in both lines. They are not secret:
   ```
   TEAM_DOMAIN = "<team>.cloudflareaccess.com"
   POLICY_AUD = "<the AUD tag>"
   ```
7. Run `npx wrangler deploy` again.

**Check:** open the address in a private window. You should have to sign in with Google. A Gmail account must be refused. With your neoprototype.ca account, the page opens and says "The GitHub token is not set up yet."

## 5. The GitHub token

1. On GitHub, open **Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token**.
2. Resource owner: **red-maple-gaming-studio**. If it is not in the list, an owner of the organization has to allow fine-grained tokens first.
3. Expiration: a year at most. Put the date in your calendar: the admin stops saving when it runs out.
4. Repository access: **Only select repositories**, and pick only `redmaple-website`.
5. Permissions: **Contents: Read and write**. GitHub adds Metadata: Read-only by itself. Nothing else.
6. Generate it. If the organization approves tokens by hand, an owner approves it now.
7. In the `worker` folder, run this, and paste the token when it asks:
   ```
   npx wrangler secret put GITHUB_TOKEN
   ```
   GitHub shows the token only once. Don't save it anywhere else. If you lose it, make a new one.

## 6. Try it

1. Reload the admin page. The posts show.
2. Set one post to Hidden and save. A few minutes later it is gone from the Devlog list, and its link still works.
3. Set it back to Published.

Then tell the website session the address of the admin page, so that the **Sign in** button can be turned on (`ADMIN_URL` in `src/data/site.ts`). The address is not secret.

## Good to know

- **Drafts are not private.** This repository is public, so anyone can read a draft's text on GitHub. Don't put anything secret in one.
- Saves show on GitHub under the name of the person who made the token. Who pressed Save is only in the Worker's log in Cloudflare.
- Everyone with a neoprototype.ca account can use the admin. For fewer people, name their emails in the policy in step 4 instead.
- To shut it all at once, revoke the token on GitHub.

## Later: admin.redmaple.neoprototype.ca

1. Move the DNS of `neoprototype.ca` to Cloudflare. Compare every record before you change the name servers.
2. In `wrangler.toml`, remove the `#` before `routes` and set `workers_dev = false`. Deploy.
3. In the Access application, change the hostname to `admin.redmaple.neoprototype.ca`.
4. Change `ADMIN_URL`.

With the DNS at Cloudflare, `redmaple.neoprototype.ca/admin/` would work too. The Worker already answers there.
