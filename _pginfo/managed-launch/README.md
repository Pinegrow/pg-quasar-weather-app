# Pinegrow Managed Launch

This folder contains generated launch-time config used by Vue Designer managed dev-server experiments.

Quasar resolves the app root before loading `quasar.config.ts`, so the managed config cannot live only inside `_pginfo/managed-launch`. The runner temporarily renames the root config to `quasar.config.pinegrow-base.ts`, writes a root proxy config that imports it, launches Quasar from the real project root, and restores the original config when the dev server stops.
