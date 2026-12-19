# Coding agents

<p class="description">Install Material UI agent skills in your coding agent.</p>

Material UI ships agent skills for common integration topics in the `@mui/material` package.

## Installation

In a project with `@mui/material` installed, run:

<codeblock storageKey="package-manager">

```bash npm
npx skills sync
```

```bash pnpm
pnpm dlx skills sync
```

</codeblock>

This links the skills that ship with `@mui/material` from `node_modules` into your coding agent's skills folder, so they match your installed version, also after upgrades.
To run sync after dependency installation, install `skills` as a dev dependency and add a `prepare` script:

```json
{
  "scripts": {
    "prepare": "skills sync -y"
  }
}
```

Commit `skills-lock.json` with your other lockfiles. In CI, `skills sync` fails if it is out of date.
