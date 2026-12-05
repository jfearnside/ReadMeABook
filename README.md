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

Not for upstream: these patches are for one household's server and are not
offered as pull requests.
