# Custom ReadMeABook build

This branch holds only patches and a GitHub workflow. The workflow builds the
latest official [ReadMeABook](https://github.com/kikootwo/ReadMeABook) release
with the patches below applied and publishes it as
`ghcr.io/jfearnside/readmeabook:latest`.

It runs daily, and whenever the patches change. It does nothing when the current
release has already been built with the current patches (image tag
`<version>-custom-<patch hash>`). If a new release breaks a patch, the build
fails and GitHub sends an email; regenerate the patch against the new tag.

| Patch | What it does |
|---|---|
| `0001-…remembered-Only-mine-toggle` | **Only mine** button on the Library page for every user: filters to the books you requested, and is remembered on that device. |
| `0002-…pin-postgres-redis-account-IDs…` | Build fix: creates the `postgres` (102:106) and `redis` (101:105) accounts before the packages install, so the image keeps the IDs the existing database volumes are owned by. Newer Debian packages would otherwise shift them, and the image's own guard refuses that build. |
| `0003-…Only-mine-button-invisible-when-on` | Fix for 0001: the button turned white-on-white when switched on. |

Not for upstream: these patches are for one household's server and are not
offered as pull requests.
