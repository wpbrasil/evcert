# 0108 — The plugin is named Evcert

**Status:** Accepted (2026-12-07).

## Context

The WordPress.org review refused "Events Certificates" as generic and descriptive: a plugin name must start with a distinctive term,
and the community origin of the plugin does not change that. The permalink is changed by asking for it in the reply; changing the
slug in the files is not enough.

## Decision

The plugin is **Evcert**, slug and text domain `evcert`, the prefix the code already used (`evcert_`, `evcert/v1`). Everything was
renamed now, while 0.71 is the first version and no site but the development one has data, because names kept in posts, export files
and agents' tool lists cannot be changed later:

- header, readme, text domain, `languages/evcert.pot`, the main file `evcert.php`, the zip and its folder;
- the folder in uploads, `uploads/evcert/` (0106);
- block names (`evcert/…`, camaleaun/draw 0.50), abilities and their category, the pattern category and icon collection, the block
  template `evcert//quick-generator`, the export's `$schema` `evcert/bundle/1`;
- the PHP namespace `Evcert` and the libraries' prefix `Evcert\Vendor`;
- composer and npm names, the repository (`wpbrasil/evcert`), the site (`wpbrasil.github.io/evcert/`) and the translations
  (`evcert-ptb`).

`NameTest` and `bin/package.sh` fail when a file that ships says the old name.

## Consequences

- Export files made before (`events-certificates/bundle/1`) are not imported; there are none outside development.
- "Evcert" also reads as an "EV certificate" (SSL): the descriptions start with what the plugin does, attendance certificates.
- `wpbrasil/evcert` is a new repository (renaming the old one needs admin rights nobody at hand had), so GitHub redirects nothing.
  `wpbrasil/events-certificates` is one commit: a notice and the redirect pages of the old site, with no release, tag, other branch or
  workflow (the deployed pages stay). `wpbrasil/wpbrasil.github.io` holds the same pages, used if the old repository ever goes away.
