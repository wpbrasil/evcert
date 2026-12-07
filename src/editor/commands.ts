/**
 * The commands of the editor's palette (docs/decisions/0064): which exist, what they are called (the UI's own words) and when they can be used, decided from the state of the editor. What each one
 * does is a plain description (`action`) that the editor carries out, so this stays pure and testable. Named `evcert/editor-<action>`.
 */
import { __, sprintf } from '@wordpress/i18n';
import { insertItems } from './inserter-items';
import type { Insertable } from './model';
import type { AlignSide } from './tree';
import type { FitMode } from './zoom';

export type CommandAction =
	| { do: 'save' | 'undo' | 'redo' | 'open-inserter' | 'toggle-list' | 'toggle-settings' | 'tab-design' | 'tab-block' | 'toggle-side' | 'preview' | 'toggle-dark' | 'zoom-in' | 'zoom-out' | 'zoom-100' | 'select-all' | 'duplicate' | 'delete' | 'group' | 'ungroup' | 'toggle-lock' | 'toggle-hide' | 'export' | 'import' | 'clear' | 'restore' }
	| { do: 'insert'; type: Insertable }
	| { do: 'language'; language: string }
	| { do: 'fit'; mode: FitMode }
	| { do: 'order'; to: 'top' | 'up' | 'down' | 'bottom' }
	| { do: 'rename' }
	| { do: 'rename-template' }
	| { do: 'add-beside'; where: 'before' | 'after' }
	| { do: 'align'; side: AlignSide }
	| { do: 'export-zip' }
	| { do: 'go'; where: 'templates' | 'certificates' | 'events' | 'quick' | 'settings' };

export type CommandSpec = { name: string; label: string; icon: string; disabled: boolean; action: CommandAction };

export type CommandState = {
	status: 'loading' | 'saved' | 'dirty' | 'saving' | 'error';
	canUndo: boolean;
	canRedo: boolean;
	panel: 'insert' | 'layers' | null;
	settingsOpen: boolean;
	side: 'front' | 'back';
	/** The declaration is on in Settings (or the back is being shown). */
	declaration: boolean;
	darkEnabled: boolean;
	dark: boolean;
	languages: Array< { value: string; label: string; isDefault: boolean } >;
	language: string;
	selection: { ids: string[]; allLocked: boolean; allHidden: boolean; oneGroup: boolean; canDelete: boolean };
	elementCount: number;
	/** Whether the saved template has pictures or installed fonts to take along in a ZIP. */
	hasFiles: boolean;
	/** Whether each place to go to has an address. */
	hasUrl: Record< 'templates' | 'certificates' | 'events' | 'quick' | 'settings', boolean >;
};

export function editorCommands( s: CommandState ): CommandSpec[] {
	const some = s.selection.ids.length > 0;
	const several = s.selection.ids.length > 1;
	const make = ( name: string, label: string, icon: string, action: CommandAction, disabled = false ): CommandSpec => ( { name: `evcert/editor-${ name }`, label, icon, disabled, action } );
	const out: CommandSpec[] = [
		make( 'save', __( 'Save', 'evcert' ), 'check', { do: 'save' }, s.status !== 'dirty' && s.status !== 'error' ),
		make( 'undo', __( 'Undo', 'evcert' ), 'undo', { do: 'undo' }, ! s.canUndo ),
		make( 'redo', __( 'Redo', 'evcert' ), 'redo', { do: 'redo' }, ! s.canRedo ),
		make( 'add', __( 'Add a block', 'evcert' ), 'plus', { do: 'open-inserter' } ),
		...insertItems().map( ( item ) => make( `add-${ item.type }`, sprintf( /* translators: %s: the name of an element (Text, Line, Rectangle…). */ __( 'Add %s', 'evcert' ), item.title ), 'plus', { do: 'insert', type: item.type } ) ),
		make( 'layers', s.panel === 'layers' ? __( 'Close List View', 'evcert' ) : __( 'Open List View', 'evcert' ), 'listView', { do: 'toggle-list' } ),
		make( 'sidebar', __( 'Show or hide the Settings panel', 'evcert' ), 'drawerRight', { do: 'toggle-settings' } ),
		make( 'tab-design', __( 'Open the Certificate tab', 'evcert' ), 'drawerRight', { do: 'tab-design' } ),
		make( 'tab-block', __( 'Open the Block tab', 'evcert' ), 'drawerRight', { do: 'tab-block' }, ! some ),
		...( s.declaration ? [ make( 'side', s.side === 'back' ? __( 'Show the certificate', 'evcert' ) : __( 'Show the declaration', 'evcert' ), 'pages', { do: 'toggle-side' } ) ] : [] ),
		make( 'preview', __( 'Preview in a new tab', 'evcert' ), 'external', { do: 'preview' } ),
		...( s.darkEnabled ? [ make( 'dark', s.dark ? __( 'Switch to light colors', 'evcert' ) : __( 'Switch to dark colors', 'evcert' ), 'seen', { do: 'toggle-dark' } ) ] : [] ),
		...( s.languages.length > 1
			? s.languages
					.filter( ( l ) => l.value !== s.language )
					.map( ( l ) => make( `language-${ l.value }`, sprintf( /* translators: %s: the name of a language. */ __( 'Edit the texts in %s', 'evcert' ), l.label ), 'globe', { do: 'language', language: l.value } ) )
			: [] ),
		make( 'fit-horizontal', __( 'Fit horizontal', 'evcert' ), 'seen', { do: 'fit', mode: 'horizontal' } ),
		make( 'fit-vertical', __( 'Fit vertical', 'evcert' ), 'seen', { do: 'fit', mode: 'vertical' } ),
		make( 'fit-view', __( 'Fit view', 'evcert' ), 'seen', { do: 'fit', mode: 'view' } ),
		make( 'zoom-in', __( 'Zoom in', 'evcert' ), 'seen', { do: 'zoom-in' } ),
		make( 'zoom-out', __( 'Zoom out', 'evcert' ), 'seen', { do: 'zoom-out' } ),
		make( 'zoom-100', __( 'Zoom to 100%', 'evcert' ), 'seen', { do: 'zoom-100' } ),
		make( 'select-all', __( 'Select all', 'evcert' ), 'check', { do: 'select-all' }, s.elementCount === 0 ),
		make( 'duplicate', __( 'Duplicate', 'evcert' ), 'copy', { do: 'duplicate' }, ! some ),
		make( 'delete', __( 'Delete', 'evcert' ), 'trash', { do: 'delete' }, ! some || ! s.selection.canDelete ),
		make( 'group', __( 'Group', 'evcert' ), 'group', { do: 'group' }, ! some ),
		make( 'ungroup', __( 'Ungroup', 'evcert' ), 'group', { do: 'ungroup' }, ! ( s.selection.oneGroup && s.selection.ids.length === 1 ) ),
		make( 'lock', s.selection.allLocked && some ? __( 'Unlock', 'evcert' ) : __( 'Lock', 'evcert' ), 'lock', { do: 'toggle-lock' }, ! some ),
		make( 'hide', s.selection.allHidden && some ? __( 'Show', 'evcert' ) : __( 'Hide', 'evcert' ), 'seen', { do: 'toggle-hide' }, ! some ),
		make( 'rename', __( 'Rename', 'evcert' ), 'pencil', { do: 'rename' }, s.selection.ids.length !== 1 ),
		make( 'rename-template', __( 'Rename template', 'evcert' ), 'pencil', { do: 'rename-template' } ),
		make( 'add-before', __( 'Add before', 'evcert' ), 'plus', { do: 'add-beside', where: 'before' }, s.selection.ids.length !== 1 ),
		make( 'add-after', __( 'Add after', 'evcert' ), 'plus', { do: 'add-beside', where: 'after' }, s.selection.ids.length !== 1 ),
		make( 'front', __( 'Bring to front', 'evcert' ), 'arrowUp', { do: 'order', to: 'top' }, ! some ),
		make( 'forward', __( 'Bring forward', 'evcert' ), 'arrowUp', { do: 'order', to: 'up' }, ! some ),
		make( 'backward', __( 'Send backward', 'evcert' ), 'arrowDown', { do: 'order', to: 'down' }, ! some ),
		make( 'back', __( 'Send to back', 'evcert' ), 'arrowDown', { do: 'order', to: 'bottom' }, ! some ),
		...( [
			[ 'left', __( 'Align left', 'evcert' ) ],
			[ 'center', __( 'Align center', 'evcert' ) ],
			[ 'right', __( 'Align right', 'evcert' ) ],
			[ 'top', __( 'Align top', 'evcert' ) ],
			[ 'middle', __( 'Align middle', 'evcert' ) ],
			[ 'bottom', __( 'Align bottom', 'evcert' ) ],
		] as Array< [ AlignSide, string ] > ).map( ( [ side, label ] ) => make( `align-${ side }`, label, `align-${ side }`, { do: 'align', side }, ! several ) ),
		make( 'export', __( 'Export', 'evcert' ), 'download', { do: 'export' } ),
		make( 'export-zip', __( 'Export with its files (.zip)', 'evcert' ), 'download', { do: 'export-zip' }, ! s.hasFiles ),
		make( 'import', __( 'Import…', 'evcert' ), 'upload', { do: 'import' } ),
		make( 'clear', __( 'Clear the design', 'evcert' ), 'trash', { do: 'clear' } ),
		make( 'restore', __( 'Restore', 'evcert' ), 'upload', { do: 'restore' } ),
		make( 'go-templates', __( 'Go to Templates', 'evcert' ), 'chevronLeft', { do: 'go', where: 'templates' }, ! s.hasUrl.templates ),
		make( 'go-certificates', __( 'Go to Certificates', 'evcert' ), 'chevronLeft', { do: 'go', where: 'certificates' }, ! s.hasUrl.certificates ),
		make( 'go-events', __( 'Go to Events', 'evcert' ), 'chevronLeft', { do: 'go', where: 'events' }, ! s.hasUrl.events ),
		make( 'go-quick', __( 'Go to Quick generator', 'evcert' ), 'chevronLeft', { do: 'go', where: 'quick' }, ! s.hasUrl.quick ),
		make( 'go-settings', __( 'Go to Settings', 'evcert' ), 'chevronLeft', { do: 'go', where: 'settings' }, ! s.hasUrl.settings ),
	];

	return out;
}
