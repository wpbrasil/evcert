<?php
/**
 * The plugin's words are in its own text domain only, evcert, the slug: the directory's translation tools read that one. Not even
 * another plugin's words reused for its labels (the WordPress.org review of 2026-12-10 counted CampTix's "wordcamporg" strings
 * although phpcs was told to ignore them; docs/decisions/0109).
 *
 * @package Evcert
 */

namespace Evcert\Tests;

/**
 * Text domains.
 */
class TextDomainTest extends Test_Case {

	/**
	 * Gettext functions whose last argument is the text domain.
	 */
	const GETTEXT = array( '__', '_e', '_x', '_ex', '_n', '_nx', '_n_noop', '_nx_noop', 'esc_html__', 'esc_html_e', 'esc_html_x', 'esc_attr__', 'esc_attr_e', 'esc_attr_x', 'translate', 'translate_nooped_plural' );

	/**
	 * Every gettext call in the PHP that ships ends with the literal 'evcert' (phpcs:ignore comments make no difference here).
	 */
	public function test_every_gettext_call_that_ships_uses_evcert() {
		$root  = dirname( __DIR__, 2 );
		$wrong = array();
		foreach ( $this->shipped_files() as $file ) {
			if ( '.php' !== substr( $file, -4 ) || 0 === strpos( $file, 'includes/third-party/' ) ) {
				continue;
			}
			foreach ( $this->gettext_domains( (string) file_get_contents( $root . '/' . $file ) ) as list( $line, $function, $domain ) ) { // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
				if ( in_array( $function, array( 'translate', 'translate_nooped_plural' ), true ) && null === $domain ) {
					continue;
				}
				if ( "'evcert'" !== $domain ) {
					$wrong[] = "$file:$line $function( … " . ( $domain ?? '(none)' ) . ' )';
				}
			}
		}
		$this->assertSame( array(), $wrong );
	}

	/**
	 * Nothing that ships, PHP or built JavaScript, names another plugin's text domain or tells phpcs to let one through; the
	 * JavaScript sources use evcert too.
	 */
	public function test_nothing_that_ships_names_another_text_domain() {
		$root  = dirname( __DIR__, 2 );
		$found = array();
		foreach ( $this->shipped_files() as $file ) {
			if ( ! preg_match( '/\.(php|js)$/', $file ) || 0 === strpos( $file, 'includes/third-party/' ) || 0 === strpos( $file, 'assets/vendor/' ) ) {
				continue;
			}
			$code = (string) file_get_contents( $root . '/' . $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
			if ( preg_match( '/wordcamporg|TextDomainMismatch/', $code ) ) {
				$found[] = $file;
			}
		}
		$sources = array_filter(
			explode( "\n", (string) shell_exec( 'git -C ' . escapeshellarg( $root ) . ' ls-files src assets/es routes blocks 2>/dev/null' ) ) // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.system_calls_shell_exec
		);
		foreach ( $sources as $file ) {
			if ( ! preg_match( '/\.(ts|tsx|js|mjs)$/', $file ) ) {
				continue;
			}
			$code = (string) file_get_contents( $root . '/' . $file ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents
			if ( preg_match_all( '/\b(?:__|_x|_n|_nx|sprintf\s*\(\s*__)\s*\([^;]*?,\s*[\'"]([a-z0-9-]+)[\'"]\s*\)/s', $code, $m ) ) {
				foreach ( array_unique( $m[1] ) as $domain ) {
					if ( 'evcert' !== $domain ) {
						$found[] = "$file: $domain";
					}
				}
			}
		}
		$this->assertSame( array(), $found );
	}

	/**
	 * The text domain of each gettext call in some PHP: the last argument at the call's own depth, as written.
	 *
	 * @param string $php PHP source.
	 * @return array<int, array{0: int, 1: string, 2: string|null}> Line, function and domain (null when the call has one argument).
	 */
	private function gettext_domains( $php ) {
		$tokens = token_get_all( $php );
		$calls  = array();
		$count  = count( $tokens );
		for ( $i = 0; $i < $count; $i++ ) {
			$token = $tokens[ $i ];
			if ( ! is_array( $token ) || T_STRING !== $token[0] || ! in_array( $token[1], self::GETTEXT, true ) ) {
				continue;
			}
			$before = $i - 1;
			while ( $before >= 0 && is_array( $tokens[ $before ] ) && T_WHITESPACE === $tokens[ $before ][0] ) {
				--$before;
			}
			if ( $before >= 0 && ( ( is_array( $tokens[ $before ] ) && in_array( $tokens[ $before ][0], array( T_FUNCTION, T_OBJECT_OPERATOR, T_DOUBLE_COLON ), true ) ) ) ) {
				continue;
			}
			$open = $i + 1;
			while ( $open < $count && is_array( $tokens[ $open ] ) && T_WHITESPACE === $tokens[ $open ][0] ) {
				++$open;
			}
			if ( $open >= $count || '(' !== $tokens[ $open ] ) {
				continue;
			}
			$depth = 0;
			$args  = array( '' );
			for ( $j = $open; $j < $count; $j++ ) {
				if ( is_array( $tokens[ $j ] ) && in_array( $tokens[ $j ][0], array( T_COMMENT, T_DOC_COMMENT ), true ) ) {
					continue;
				}
				$text = is_array( $tokens[ $j ] ) ? $tokens[ $j ][1] : $tokens[ $j ];
				if ( in_array( $text, array( '(', '[', '{' ), true ) || ( is_array( $tokens[ $j ] ) && in_array( $tokens[ $j ][0], array( T_CURLY_OPEN, T_DOLLAR_OPEN_CURLY_BRACES ), true ) ) ) {
					++$depth;
					if ( 1 === $depth ) {
						continue;
					}
				} elseif ( in_array( $text, array( ')', ']', '}' ), true ) ) {
					--$depth;
					if ( 0 === $depth ) {
						break;
					}
				} elseif ( ',' === $text && 1 === $depth ) {
					$args[] = '';
					continue;
				}
				$args[ count( $args ) - 1 ] .= $text;
			}
			$args = array_map( 'trim', $args );
			if ( count( $args ) > 1 && '' === end( $args ) ) {
				array_pop( $args ); // A trailing comma.
			}
			$calls[] = array( $token[2], $token[1], count( $args ) > 1 ? end( $args ) : null );
		}
		return $calls;
	}
}
