# 0109 — Only the evcert text domain; CampTix's Setup tabs come from CampTix; inline script data is JSON_HEX_TAG-encoded

**Status:** Accepted (2026-12-10). Asked by the WordPress.org plugin review of evcert-0.71.zip.

## Context

The review counted five strings in CampTix's text domain, `wordcamporg`, although phpcs was told to let them through: on Tickets >
Setup > Certificates the plugin draws Setup's page (0057) and printed CampTix's tab labels and title in CampTix's words. It also
flagged the editor's translation JSON (`load_script_translations()`), put into an inline script as it was read: a translation holding
`</script>` would end the script.

## Decision

- **Only `evcert`.** Setup's tabs are printed by CampTix's own setup object: `draw_setup_page()` keeps the object whose `menu_setup`
  it takes off the hook (`setup_object()`), and `setup_tabs()` calls its `menu_setup_tabs()`, which prints CampTix's labels in its
  translations and applies `camptix_setup_sections`, where the Certificates tab comes in. `method_exists()`, not `is_callable()`:
  CampTix's main object answers any method through `__call()`. A setup object without the method gets only the tabs of the filter.
  The title, "CampTix Setup", is an `evcert` string (`get_admin_page_title()` says "Setup"). When CampTix's page is not on the hook,
  the plugin no longer draws one. `TextDomainTest` reads every gettext call that ships and fails on any other domain.
- **`Assets\inline_json()`** (`wp_json_encode()` with `JSON_HEX_TAG | JSON_HEX_AMP`, no `JSON_UNESCAPED_SLASHES`) encodes the data of
  every `wp_add_inline_script()`; the translation JSON is decoded (as objects, so `{}` stays an object) and encoded again, and a file
  that is not JSON adds nothing. `InlineScriptTest` fails on an inline script that puts in a variable or `wp_json_encode()` without it.

## Consequences

- CampTix's tab links are its own (`add_query_arg()` on the current address, as on its other sections).
- The generated PHP in `build/` keeps `wp_json_encode()`'s default flags, which already write `<\/script>` (`AssetsTest`), and
  `wp_localize_script()` (core's encoding) is left as it is.
