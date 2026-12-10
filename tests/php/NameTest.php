<?php
/**
 * The plugin is Evcert (slug evcert): its headers, blocks, abilities, folder in uploads and export format, and nothing that ships says
 * the name it had before (the WordPress.org review refused it as generic; docs/decisions/0108).
 *
 * @package Evcert
 */

namespace Evcert\Tests;

/**
 * The name everywhere.
 */
class NameTest extends Test_Case {

	/**
	 * The header and the names the plugin gives to WordPress.
	 */
	public function test_the_plugin_is_evcert() {
		$root = dirname( __DIR__, 2 );
		$data = get_file_data(
			$root . '/evcert.php',
			array(
				'name'   => 'Plugin Name',
				'domain' => 'Text Domain',
				'uri'    => 'Plugin URI',
			)
		);
		$this->assertSame(
			array(
				'name'   => 'Evcert',
				'domain' => 'evcert',
				'uri'    => 'https://github.com/wpbrasil/evcert',
			),
			$data
		);
		foreach ( glob( $root . '/blocks/*/block.json' ) as $file ) {
			$block = json_decode( (string) file_get_contents( $file ), true ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
			$this->assertSame( 'evcert', $block['textdomain'] ?? '', $file );
			$this->assertStringStartsWith( 'evcert/', $block['name'], $file );
		}
		$this->assertSame( untrailingslashit( wp_get_upload_dir()['basedir'] ) . '/evcert', \Evcert\Storage\base(), 'uploads/sites/N/evcert on a subsite.' );
		$this->assertSame( 'evcert/bundle/1', \Evcert\Bundle\SCHEMA );
		$this->assertSame( 'evcert//quick-generator', \Evcert\QuickGenerator\TEMPLATE_NAME );
		if ( function_exists( 'wp_get_abilities' ) ) {
			$mine = array_filter(
				wp_get_abilities(),
				static function ( $ability ) {
					return 'evcert' === $ability->get_category();
				}
			);
			$this->assertNotEmpty( $mine );
			foreach ( $mine as $ability ) {
				$this->assertStringStartsWith( 'evcert/', $ability->get_name() );
			}
		}
	}

	/**
	 * No file that goes into the zip says the old name.
	 */
	public function test_nothing_that_ships_says_the_old_name() {
		$root  = dirname( __DIR__, 2 );
		$found = array();
		foreach ( $this->shipped_files() as $file ) {
			if ( preg_match( '/events[-_ ]?certificates?|EventsCertificate/i', $file . "\n" . file_get_contents( $root . '/' . $file ) ) ) { // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
				$found[] = $file;
			}
		}
		$this->assertSame( array(), $found );
	}
}
