# What stays on this machine

The dossier folder is shared. What is personal stays on this machine, in the user's **state folder**:
`printenv XDG_STATE_HOME`, or `~/.local/state` if that prints nothing; on Windows `$env:LOCALAPPDATA`
(PowerShell).

Read these two files there with the Read tool, in this order, before you ask for anything they hold:

1. `<state folder>/app-dossier/settings.md`: this skill's settings.
2. `<state folder>/screenreader-speech-capture/skills/settings.md`, only if the first doesn't exist: the screen
   reader skills keep the same lines there. Show the user its dossier folder and addresses, and copy those lines
   into the first file once they agree. Leave this one as it is.

Neither exists: ask the user, and create the first.

```markdown
- Dossier folder: /home/me/dossiers
- Address shop/test: https://test.shop.example.com
```

- What the request says wins over the file.
- After the user told or confirmed one, write it and say so in one line.
- A stored value is a default that may be out of date: show the ones you use in your next message, so the user
  can correct them. Don't ask about them one by one.
- **An address is test or production only as the user said** for that app and environment. One that isn't stored
  counts as production until they say, and a host in a `productionHosts` that applies to the app is production
  whatever is stored.
- **An app without an address** whose shared layout or sign-in note another app uses too: suggest that app's
  address for the environment of the same name, and store it once the user confirmed it for this app.
- Never store approvals, passwords, or anything in a URL that signs someone in.

## Earlier explorations

The skill `explorative-screenreader-test` saves its reports next to the `app-dossier` folder, in
`screenreader-speech-capture/skills/runs/<app>/explore/`, or under the page's host in place of `<app>` if there was
no dossier. If the folder isn't there, there are none.
