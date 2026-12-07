---
title: "Abilities"
description: "The WordPress Abilities API actions the plugin registers."
---

The plugin registers **abilities** (WordPress's Abilities API), so tools and agents can work with events and certificates. They need the management capability.

| Ability | What it does |
|---|---|
| `evcert/get-overview` | Where to start: whether certificates can be checked on this site, who signs, how many certificates there are by state, the events, the templates and the active integrations. |
| `evcert/get-design-schema` | Start here to work with a template: how a design is written as block markup (the blocks, the rules, an example), the field keys, fonts, roles, languages and limits. |
| `evcert/get-templates` | Lists the templates: roles, default, Quick generator's, certificates drawn, where to edit. |
| `evcert/get-template` | Reads one template whole, as block markup (what it is kept as and Export writes). |
| `evcert/validate-design` | Checks the markup of a design as saving does, changing nothing: the markup that would be kept, what was dropped and where. |
| `evcert/update-template` | Changes a template's title, roles and/or whole design as block markup (cleaned as the editor's save; `dry_run`, `if_modified`). |
| `evcert/patch-template` | Changes elements of a template by their id (set, insert, remove, move), all or nothing, saved like update-template. |
| `evcert/render-template` | Draws a template (or the markup of a design) as a certificate with the preview data, in a language, light or dark, front or declaration page: `html`, `pdf` (base64) or `png` (base64, where the host has Imagick with Ghostscript). |
| `evcert/create-template` | Makes a template from Basic, blank, a copy, or the markup of a design you bring (cleaned; dropped parts reported). |
| `evcert/set-template-use` | Makes a template the default (everyone left) or the Quick generator's. |
| `evcert/move-template` | Moves a template in the list: up or down, or after another template (the place a drag gives). |
| `evcert/trash-template`, `evcert/restore-template` | Move a template to the Trash (never the default) and back. |
| `evcert/delete-template` | Deletes a template in the Trash for good (`confirm: true`). |
| `evcert/restore-starter-templates` | Makes the Basic and Meetup starters that are missing. |
| `evcert/trash-event`, `evcert/restore-event` | Move an event to the Trash (participants and certificates stay) and bring it back. |
| `evcert/delete-event` | Deletes an event in the Trash for good (`confirm: true`); its certificates stay valid. |
| `evcert/update-participant` | Changes a participant's name and e-mail. |
| `evcert/restore-participants` | Takes participants out of the event's Trash. |
| `evcert/correct-certificate` | Corrects a valid certificate (a new code with verification on, in place without). |
| `evcert/trash-certificate`, `evcert/restore-certificate` | Move a certificate to the Trash (its code stops answering) and back. |
| `evcert/delete-certificate` | Deletes a certificate in the Trash for good (`confirm: true`). |
| `evcert/run-tool` | Runs a tool of Settings > Tools (pages, starter templates, tables, addresses, cache); what moves a page to the Trash needs `confirm: true`. |
| `evcert/export-data` | Exports templates, events, people, certificates and/or settings as a bundle in JSON (what Settings > Export writes, without the pictures and fonts of a ZIP). |
| `evcert/import-data` | Brings a bundle in; what is there is skipped, `existing: update` and the settings section need `confirm: true`. |
| `evcert/export-template` | Gives a template as the file the editor's Export writes (block markup). |
| `evcert/import-template` | Makes a template from such a file, or rewrites the one named by `id`. |
| `evcert/get-events` | Lists events. |
| `evcert/create-event`, `evcert/update-event` | Add or change an event. |
| `evcert/get-participants` | Lists an event's participants (not the Trash). |
| `evcert/add-participants` | Adds participants. |
| `evcert/set-participant-status` | Marks attended, no-show or registered. |
| `evcert/remove-participants` | Moves participants to the event's Trash. |
| `evcert/issue-certificates` | Issues the certificates of who attended. |
| `evcert/get-certificates` | Lists or searches certificates (not the Trash); also answers "is this code valid?". |
| `evcert/revoke-certificate` | Revokes a certificate: its page then says it is no longer valid. |
| `evcert/quick-issue` | Creates an event, adds who attended and issues their certificates in one go. |
| `evcert/import-wordcamp-people`, `evcert/import-gatherpress-event` | Bring the people of a WordCamp, or an event of GatherPress, in (only where that integration is active). |
| `evcert/get-settings`, `evcert/update-settings` | Reads and changes settings. |

Run `wp-json/wp-abilities/v1` on your site for the exact list and schemas.
