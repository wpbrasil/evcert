<?php
/**
 * The command palette on the plugin's own screens: where to go, a new template, the tabs of the settings and a search of the templates. The core palette lists the menu items by itself; this
 * adds what it cannot know (docs/decisions/0064). The editor and the two generators have their own commands and do not load this.
 *
 * @package Evcert
 */

namespace Evcert\AdminCommands;

use Evcert\Admin;
use Evcert\Designs;

defined( 'ABSPATH' ) || exit;

/**
 * Hooks.
 */
function bootstrap() {
	add_action( 'admin_enqueue_scripts', __NAMESPACE__ . '\enqueue', 20 );
}

/**
 * Whether the commands load on a screen: a screen of the plugin, except the editor (a template with `design`) and the generators, which have their own.
 *
 * @param string               $page  The `page` of the screen.
 * @param array<string, mixed> $query Its other query arguments.
 * @return bool
 */
function loads_on( $page, array $query ) {
	$ours = array( 'evcert-certificate', 'evcert-options', 'evcert-event', 'evcert-people', 'evcert-export', 'evcert-import', 'evcert-template' );
	if ( ! in_array( $page, $ours, true ) ) {
		return false;
	}

	return ! ( 'evcert-template' === $page && ! empty( $query['template'] ) );
}

/**
 * What the script is given.
 *
 * @return array<string, mixed>
 */
function config() {
	$urls = array(
		'certificates' => Admin\page_url(),
		'templates'    => \Evcert\Templates\url(),
		'newTemplate'  => \Evcert\Templates\action_url( 'new' ),
		'quick'        => admin_url( 'admin.php?page=' . \Evcert\Generator\SLUG ),
		'settings'     => Admin\settings_url(),
	);
	if ( \Evcert\Environment\own_events() ) {
		$urls['events'] = \Evcert\EventsAdmin\url();
	}
	foreach ( array(
		'export' => \Evcert\BundleAdmin\EXPORT,
		'import' => \Evcert\BundleAdmin\IMPORT,
	) as $key => $screen ) {
		if ( \Evcert\Restrictions\allows( $key ) ) {
			$urls[ $key ] = \Evcert\BundleAdmin\url( $screen );
		}
	}
	$tabs = array();
	foreach ( Admin\settings_tabs() as $slug => $tab ) {
		$tabs[] = array(
			'slug'  => (string) $slug,
			'label' => (string) $tab[0],
			'url'   => add_query_arg( 'tab', $slug, Admin\settings_url() ),
		);
	}
	$templates = array();
	foreach ( Designs\templates() as $post ) {
		$templates[] = array(
			'id'    => (int) $post->ID,
			'title' => (string) $post->post_title,
			'url'   => \Evcert\AdminApp\url( $post->ID ),
		);
	}

	return array(
		'urls'      => $urls,
		'tabs'      => $tabs,
		'templates' => $templates,
	);
}

/**
 * Loads the commands on the screens of the plugin.
 */
function enqueue() {
	// phpcs:disable WordPress.Security.NonceVerification.Recommended -- which screen this is: nothing is changed.
	$page = isset( $_GET['page'] ) ? sanitize_key( wp_unslash( $_GET['page'] ) ) : '';
	if ( ! current_user_can( Admin\CAPABILITY ) || ! loads_on( $page, array( 'template' => isset( $_GET['template'] ) ? sanitize_text_field( wp_unslash( $_GET['template'] ) ) : '' ) ) ) {
		return;
	}
	// phpcs:enable
	$built = dirname( __DIR__ ) . '/build-blocks/admin-commands.min.asset.php';
	if ( ! is_readable( $built ) ) {
		return;
	}
	$asset = require $built;
	wp_register_script( 'evcert-admin-commands', plugins_url( 'build-blocks/admin-commands.min.js', dirname( __DIR__ ) . '/evcert.php' ), array_merge( $asset['dependencies'], array( 'wp-commands' ) ), $asset['version'], true );
	wp_set_script_translations( 'evcert-admin-commands', 'evcert' );
	wp_enqueue_script( 'evcert-admin-commands' );
	// What the script is given is made in the footer: the settings tabs are known once the screen has been drawn.
	add_action( 'admin_print_footer_scripts', __NAMESPACE__ . '\\give_config', 5 );
}

/**
 * Gives the script its configuration.
 */
function give_config() {
	wp_add_inline_script( 'evcert-admin-commands', 'window.evcertAdminCommands = ' . \Evcert\Assets\inline_json( config() ) . ';', 'before' );
}
