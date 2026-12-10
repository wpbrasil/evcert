<?php
/**
 * Data given to inline scripts cannot end the script tag: it is encoded by Assets\inline_json() (JSON_HEX_TAG | JSON_HEX_AMP), the
 * editor's translation JSON included, which is decoded and encoded again (the WordPress.org review of 2026-12-10;
 * docs/decisions/0109).
 *
 * @package Evcert
 */

namespace Evcert\Tests;

/**
 * Inline scripts.
 */
class InlineScriptTest extends Test_Case {

	/**
	 * A translation that tries to end the script.
	 */
	const HOSTILE = '</script><script>alert(1)</script>';

	/**
	 * The scripts as they were before the test.
	 *
	 * @var \WP_Scripts|null
	 */
	private $scripts;

	/**
	 * Keeps the site's scripts: the test registers its own on a new set.
	 */
	protected function set_up() {
		parent::set_up();
		$this->scripts = $GLOBALS['wp_scripts'] ?? null;
	}

	/**
	 * The site's scripts are put back.
	 */
	protected function tear_down() {
		$GLOBALS['wp_scripts'] = $this->scripts; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- put back as it was.
		remove_all_filters( 'pre_load_script_translations' );
		parent::tear_down();
	}

	/**
	 * No "<", ">" or "&" comes out, and the value reads back the same.
	 */
	public function test_inline_json_cannot_end_the_script() {
		foreach ( array( self::HOSTILE, "<!-- & ' \"", array( 'a' => array( '<b>' => '</script>' ) ) ) as $value ) {
			$json = \Evcert\Assets\inline_json( $value );
			$this->assertDoesNotMatchRegularExpression( '/[<>&]/', $json );
			$this->assertSame( $value, json_decode( $json, true ) );
		}
	}

	/**
	 * The editor's translations are given to wp.i18n in an inline script: a translation with a closing script tag stays inside it,
	 * and the translations read back the same.
	 */
	public function test_the_editor_translations_cannot_end_the_script() {
		$translations = array(
			'locale_data' => array(
				'evcert' => array(
					''      => array(
						'domain' => 'evcert',
						'lang'   => 'pt_BR',
					),
					'Hello' => array( self::HOSTILE ),
				),
			),
		);
		$script       = $this->editor_translations_script( (string) wp_json_encode( $translations, JSON_UNESCAPED_SLASHES ) );
		$this->assertStringNotContainsString( '</script', $script );
		$this->assertStringNotContainsString( '<script', $script );
		$this->assertSame( 1, preg_match( '/\)\( (.*) \);$/s', $script, $m ) );
		$this->assertSame( $translations, json_decode( $m[1], true ) );
	}

	/**
	 * A translation file that is not JSON gives nothing to the script.
	 */
	public function test_invalid_translation_json_adds_nothing() {
		$this->assertSame( '', $this->editor_translations_script( self::HOSTILE ) );
	}

	/**
	 * Every inline script of the plugin is given its data through inline_json(): nothing else, no variable and no wp_json_encode(),
	 * is put into one. (The generated PHP in build/ keeps wp_json_encode()'s default flags, which write "<\/script>"; AssetsTest.)
	 */
	public function test_every_inline_script_goes_through_inline_json() {
		$root  = dirname( __DIR__, 2 );
		$files = array_merge( array( $root . '/evcert.php' ), $this->php_files( $root . '/includes' ) );
		$wrong = array();
		foreach ( $files as $file ) {
			$tokens = token_get_all( (string) file_get_contents( $file ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
			$count  = count( $tokens );
			for ( $i = 0; $i < $count; $i++ ) {
				if ( ! is_array( $tokens[ $i ] ) || T_STRING !== $tokens[ $i ][0] || 'wp_add_inline_script' !== $tokens[ $i ][1] ) {
					continue;
				}
				$line  = $tokens[ $i ][2];
				$depth = 0;
				$arg   = 0;
				$safe  = 0;
				for ( $j = $i + 1; $j < $count; $j++ ) {
					$token = $tokens[ $j ];
					$text  = is_array( $token ) ? $token[1] : $token;
					if ( '(' === $text ) {
						++$depth;
						if ( $safe ) {
							++$safe;
						}
						continue;
					}
					if ( ')' === $text ) {
						--$depth;
						if ( $safe ) {
							--$safe;
							if ( 1 === $safe ) {
								$safe = 0;
							}
						}
						if ( 0 === $depth ) {
							break;
						}
						continue;
					}
					if ( ',' === $text && 1 === $depth ) {
						++$arg;
						continue;
					}
					if ( 1 !== $arg || $safe ) {
						continue;
					}
					if ( is_array( $token ) && in_array( token_name( $token[0] ), array( 'T_STRING', 'T_NAME_QUALIFIED', 'T_NAME_FULLY_QUALIFIED' ), true ) && 'inline_json' === substr( $token[1], -11 ) ) {
						$safe = 1;
						continue;
					}
					if ( is_array( $token ) && ( T_VARIABLE === $token[0] || 'wp_json_encode' === ltrim( $token[1], '\\' ) ) ) {
						$wrong[] = substr( $file, strlen( $root ) + 1 ) . ':' . $line . ' ' . $token[1];
						break;
					}
				}
			}
		}
		$this->assertSame( array(), $wrong );
	}

	/**
	 * What editor_translations() adds before the editor's data script, for a translation file that holds this.
	 *
	 * @param string $json The translation file's content.
	 * @return string
	 */
	private function editor_translations_script( $json ) {
		unset( $GLOBALS['wp_scripts'] );
		wp_register_script( 'evcert-editor-data', false, array( 'wp-i18n' ), '1', false );
		add_filter(
			'pre_load_script_translations',
			static function () use ( $json ) {
				return $json;
			}
		);
		\Evcert\AdminApp\editor_translations();
		return implode( '', (array) wp_scripts()->get_data( 'evcert-editor-data', 'before' ) );
	}

	/**
	 * The plugin's PHP files under a folder, its third-party libraries left out.
	 *
	 * @param string $dir Folder.
	 * @return string[]
	 */
	private function php_files( $dir ) {
		$files = array();
		$it    = new \RecursiveIteratorIterator( new \RecursiveDirectoryIterator( $dir, \FilesystemIterator::SKIP_DOTS ) );
		foreach ( $it as $file ) {
			if ( 'php' === $file->getExtension() && false === strpos( $file->getPathname(), '/third-party/' ) ) {
				$files[] = $file->getPathname();
			}
		}
		sort( $files );
		return $files;
	}
}
