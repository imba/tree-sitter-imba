def newlineCommaSep(_, rule)
	seq
		rule
		repeat seq
			# _._newline
			seq optional(','), optional(_.comment), _._newline
			rule
	# seq(rule, repeat(seq(seq(optional(","), _._newline), rule)))

def commaSep1(rule)
	seq(rule, repeat(seq(",", rule)))

def commaSep(rule)
	optional commaSep1(rule)

def sep1 rule, separator
	seq rule, repeat(seq(separator, rule))

module.exports = grammar
	name: "imba"

	conflicts: do [
		[$1.call_expression, $1.program]
		[$1.call_expression, $1._statement_block]
		[$1.program, $1.statement_block]
		[$1._statement_block, $1.statement_block]
		[$1.call_expression, $1._initializer]
		[$1.decorator, $1.decorator_call_expression]
		[$1.arguments, $1.parenthesized_expression]

		[$1.primary_expression, $1._property_name],
		[$1.primary_expression, $1.parenless_named_call_expression],
		[$1.primary_expression, $1.rest_pattern],
		[$1.primary_expression, $1.pattern],
		[$1.array, $1.computed_property_name],
		[$1.array, $1.array_pattern],
		[$1.object, $1.object_pattern],
		[$1.assignment_expression, $1.pattern],
		[$1.assignment_expression, $1.object_assignment_pattern],
		[$1.declaration, $1.primary_expression]
		[$1.subscript_expression, $1.arrow_function]
		[$1.program, $1.subscript_expression]
		[$1.program, $1.bang_expression]
		[$1.primary_expression, $1.bang_expression]
		[$1.program, $1._binary_term]
		[$1._statement_block, $1.subscript_expression]
		[$1._statement_block, $1.bang_expression]
		[$1._statement_block, $1._binary_term]
		[$1._initializer, $1.subscript_expression]
		[$1._initializer, $1.bang_expression]
		[$1._initializer, $1._binary_term]
		[$1.lexical_declaration, $1.class_declaration]
		[$1.if_statement]
		[$1.assignment_expression, $1._binary_term]
		[$1.export_statement, $1._binary_term]
		[$1.call_expression, $1._binary_term]
		[$1.subscript_expression, $1._binary_term]
			[$1.bang_expression, $1._binary_term]
			[$1.member_expression, $1._binary_term]
			[$1.call_expression, $1.member_expression, $1.subscript_expression, $1._binary_term]
		[$1.augmented_assignment_expression, $1._binary_term]
		[$1.new_expression, $1.primary_expression]
		[$1.object, $1.interpolation_object]
			[$1.object, $1._array_element]
			[$1.object, $1._initializer_object_entry]
			[$1.function_declaration, $1.method_definition]
			[$1.import_statement, $1.decorated_field_statement]
		],

	externals: do [
		$1._newline
		$1._indent
		$1._dedent
		$1.css_property_name
		$1.css_selector
		$1.css_value
		$1.css_string
		$1.css_number_value
		$1.css_unit
		$1.css_operator
		$1.css_comment
	]
	### supertypes:
	# an array of hidden rule names which should
	# be considered to be ‘supertypes’ in the generated node types file
	###
	supertypes: do [
		$1.declaration
		$1.expression_statement
		$1.primary_expression
		$1.pattern
	]


	### inline
	# an array of rule names that should be automatically removed from the
	# grammar by replacing all of their usages with a copy of their definition.
	# This is useful for rules that are used in multiple places but for which
	# you don’t want to create syntax tree nodes at runtime.
	###
	inline: do [
		$1._formal_parameter
		$1.statement
		$1.expression_statement
	# 	$1._semicolon
		$1._identifier
		$1._reserved_identifier
		$1._tag_element
		$1.tag_postfix_for
		$1.tag_fragment_for_statement
		$1._lhs_expression
		$1._update_argument
		$1.parenless_call_tail
		$1.parenless_call_statement_tail
		$1.update_operator
	],


	### precedences
	# an array of array of strings, where each array of strings defines named precedence levels in descending order.
	# These names can be used in the prec functions to define precedence relative only to other names
	# in the array, rather than globally. Can only be used with parse precedence, not lexical precedence.
	###
	precedences: do [
		[
			'member'
			'call'
			# 		$1.update_expression
			# 		'unary_void'
			# 		'binary_exp'
			# 		'binary_times'
			# 		'binary_plus'
			# 		'binary_shift'
			# 		'binary_compare'
			# 		'binary_relation'
			# 		'binary_equality'
			# 		'bitwise_and'
			# 		'bitwise_xor'
			# 		'bitwise_or'
			# 		'logical_and'
			# 		'logical_or'
			# 		'ternary'
			# 		$1.sequence_expression
			# 		$1.arrow_function
		],
		['assign', $1.primary_expression]
		['member', 'new', 'call', $1.expression_statement]
		['declaration', 'literal']
		[$1.assignment_expression, $1.pattern]
	# [$1.method_definition, 'literal']
	# [$1.method_definition,$1.getter, $1.setter, $1.field_definition]
		[$1.primary_expression, $1.statement_block, 'object']
		# [$1._inline_statement_block, $1.subscript_expression]
		[$1.import_statement, $1.import]
		[$1.export_statement, $1.primary_expression]
	],


	### extras
	# an array of tokens that may appear anywhere in the language.
	# This is often used for whitespace and comments.
	# The default value of extras is to accept whitespace.
	# To control whitespace explicitly, specify extras: do [] in your grammar.
	###
	extras: do [
		# python whitespace
		# didn't test this yet
		/[\s\f\uFEFF\u2060\u200B]|\\\r?\n/
		# js whitespace
		# /[\s\p{Zs}\uFEFF\u2060\u200B]/
	]

	word: do $1.identifier


	rules:
		program: do repeat seq $1.statement, optional(";")

		debugger_statement: do 'debugger'
		break_statement: do prec.right 2, seq('break', optional $1.expression_statement)
		continue_statement: do prec.right 2, seq('continue', optional $1.expression_statement)

		statement: do seq(
			choice
				$1.comment
				$1.export_statement
				$1.import_statement
				$1.debugger_statement
				$1.postfix_control_statement
				$1.postfix_condition_statement
				$1.css_statement
				$1.tag_statement
				$1.decorated_field_statement
				$1.continued_member_statement
				$1.update_statement
				$1.parenless_do_statement
				$1.parenless_call_statement
				$1.expression_statement
				$1.declaration
				$1.statement_block

				$1.if_statement
				$1.elif_clause
				$1.else_clause
				$1.compile_condition_statement
				$1.for_statement
				$1.while_statement
				$1.try_statement
				# $1.switch_statement
				# $1.for_in_statement
				# $1.do_statement
				# $1.with_statement

				$1.break_statement
				$1.continue_statement
				$1.return_statement
				$1.throw_statement
				# $1.empty_statement
				# $1.labeled_statement
			optional $1.comment
		)

		_inline_statement: do prec.right 1, choice
			$1.return_statement
			$1.throw_statement
			$1.break_statement
			$1.continue_statement
			$1.update_statement
			$1.parenless_do_statement
			$1.parenless_call_statement
			$1.expression_statement

		_arrow_inline_body: do prec.right 1, choice
			$1.return_statement
			$1.throw_statement
			$1.break_statement
			$1.continue_statement
			prec(30, $1.expression_statement)

		namespace_export: do seq
			'*', 'as', $1._module_export_name

		_module_export_name: do choice
			$1.identifier
			$1.string

		export_clause: do seq
			'{',
			commaSep($1.export_specifier),
			optional(','),
			'}'

		export_specifier: do seq
			field('name', $1._module_export_name)
			optional seq
				'as',
				field('alias', $1._module_export_name)

		return_statement: do prec.right 2, seq(
			'return'
			optional $1.expression_statement
		)

		throw_statement: do prec.right 2, seq(
			'throw'
			optional $1.expression_statement
		)

		postfix_condition_statement: do prec.right 3, seq(
			field 'body', choice(
				$1.assignment_expression
				$1.augmented_assignment_expression
				$1.call_expression
				$1.bang_expression
				$1.unary_expression
				$1.primary_expression
			)
			field 'operator', choice('if', 'unless', 'while')
			field 'condition', $1.expression_statement
			repeat seq(
				field 'condition_operator', $1.binary_operator
				field 'condition', $1._binary_term
			)
		)

		postfix_control_statement: do choice(
			prec.right 5, seq(
				field 'keyword', 'return'
				field 'operator', 'unless'
				field 'condition', $1.identifier
				field 'body', $1.tag_statement
			)
			prec.right 4, seq(
				field 'keyword', choice('return', 'break', 'continue', 'throw')
				optional field('value', $1.expression_statement)
				field 'operator', choice('if', 'unless', 'while', 'until')
				field 'condition', choice($1.lexical_declaration, $1.expression_statement)
				repeat seq(
					field 'condition_operator', $1.binary_operator
					field 'condition', $1._binary_term
				)
			)
		)

		css_statement: do prec.right 4, seq
			optional 'global'
			'css'
			repeat field('selector', choice($1.css_function, $1.css_selector, $1.css_operator, $1.css_property, $1.css_group, $1.css_number, $1.css_string, $1.css_interpolation, $1.css_value))
			choice
				field('body', $1.css_block)
				$1._newline

		css_block: do seq
			$1._indent
			repeat1 $1.css_rule
			$1._dedent

		css_rule: do prec.right choice
			seq
				repeat1 $1.css_part
				field('body', $1.css_block)
			seq
				repeat1 $1.css_part
				$1._newline

		css_part: do choice
			$1.css_property
			$1.css_function
			alias($1.tag_dynamic_call, $1.css_value)
			$1.css_group
			$1.css_number
			$1.css_string
			$1.css_interpolation
			$1.css_selector
			$1.css_value
			$1.css_operator
			alias($1.css_comment, $1.comment)

		css_property: do prec.right seq
			field('name', $1.css_property_name)
			':'

		css_function: do prec 1, seq
			field('name', choice($1.css_value, $1.css_selector))
			field 'arguments', choice
				$1.css_arguments
				alias($1.tag_dynamic_call, $1.css_arguments)

		css_arguments: do seq
			'('
			repeat choice
				$1.css_function
				$1.css_group
				$1.css_number
				$1.css_string
				$1.css_interpolation
				$1.css_selector
				$1.css_value
				$1.css_operator
			')'

		css_group: do token(/\([^)\n]*\)/)

		css_interpolation: do token(/\{[^}\n]*\}/)

		css_number: do seq
			field('value', $1.css_number_value)
			optional field('unit', $1.css_unit)

		tag_statement: do prec.right 1, choice(
			$1.tag_fragment_for_statement
			seq
				$1.tag_fragment
				optional field('body', choice($1._suite, $1.tag_statement, $1.expression_statement))
			seq
				$1._tag_element
				optional field('body', choice($1._suite, $1.tag_statement, $1.expression_statement))
				optional seq(
					field 'operator', choice('if', 'unless')
					field 'condition', $1.expression_statement
				)
			)

		tag_postfix_for: do prec.right 2, seq
			'for'
			field('tail', $1.parenless_call_statement_raw_tail)

		tag_fragment_for_statement: do prec.right 2, seq
			$1.tag_fragment
			field('iterator', $1.tag_postfix_for)
			field('body', $1._suite)

		decorator: do seq
			'@'
			choice
				alias($1.identifier, $1.decorator_identifier)
				alias($1.decorator_member_expression, $1.member_expression)
				alias($1.decorator_call_expression, $1.call_expression)

		import_clause: do choice
			$1.namespace_import
			$1.named_imports
			seq
				$1.identifier
				optional seq
					','
					choice
						$1.namespace_import
						$1.named_imports

		namespace_import: do seq
			"*", "as", $1.identifier


		named_imports: do seq
			'{'
			choice
				seq
					commaSep($1.import_specifier)
					optional(',')
				seq
					$1._indent
					repeat seq
						$1.import_specifier
						optional ','
						$1._newline
					$1._dedent
			'}'

		import_specifier: do choice
			field('name', $1.identifier)
			seq
				'@'
				field('name', alias($1.identifier, $1.decorator_identifier))
			seq
				field('name', $1._module_export_name)
				'as'
				field('alias', $1.identifier)

		decorator_call_expression: do prec 'call', seq
			field 'function', choice
				alias($1.identifier, $1.decorator_identifier),
				alias($1.decorator_member_expression, $1.member_expression)
			field('arguments', $1.arguments)

		arguments: do seq
			'('
			commaSep optional choice $1.pad_call_expression, $1.parenless_call_expression, $1.expression_statement, $1.spread_element, $1.pair
			')'

		parenless_args: do prec.left seq
			commaSep1 $1.parenless_pair
			$1._newline

		parenless_pair: do seq
			field 'key', choice(
				alias(choice($1.identifier, $1._reserved_identifier), $1.property_identifier)
				$1.string
				$1.number
			)
			':'
			field 'value', $1.expression_statement

		parenless_call_statement: do prec.right 2, seq
			optional field('operator', choice('await', 'try'))
			field('function', choice($1.member_expression, $1.identifier))
			field 'arguments', $1.parenless_call_statement_tail

		parenless_do_statement: do prec.right 3, seq
			optional field('operator', choice('await', 'try'))
			field('function', choice($1.member_expression, $1.identifier))
			field 'arguments', $1.parenless_do_tail
			field 'body', $1._statement_block

		parenless_call_expression: do prec.right 6, seq
			field('function', choice($1.member_expression, $1.identifier))
			field 'arguments', $1.parenless_call_tail

		pad_call_expression: do prec.right 6, seq
			field('function', alias('pad', $1.identifier))
			$1._parenless_gap
			field 'argument', choice(
				$1.call_expression
				$1.member_expression
				$1.unary_expression
			)

		parenless_call_tail: do choice(
			$1.parenless_call_raw_tail
		)

		parenless_call_statement_tail: do choice(
			$1.parenless_call_statement_raw_tail
		)

		parenless_do_tail: do token.immediate(prec(1, /[ \t]+["'`][^#\n]*["'`][ \t]+do/))

		parenless_call_raw_tail: do token.immediate(choice(
			/[ \t]+["'`][^\n]*/
			/[ \t]+[A-Zb-ce-np-z_$0-9][^@#}\n)]*/
			/[ \t]+a(?:[^n@#}\n)][^@#}\n)]*|n(?:[^d@#}\n)][^@#}\n)]*)|d[A-Za-z0-9_$?-]+[^@#}\n)]*)/
			/[ \t]+d(?:[^o@#}\n)][^@#}\n)]*)?/
			/[ \t]+do[A-Za-z0-9_$?-]+[^@#}\n)]*/
			/[ \t]+o(?:[^rf@#}\n)][^@#}\n)]*|r[A-Za-z0-9_$?-]+[^@#}\n)]*|f[A-Za-z0-9_$?-]+[^@#}\n)]*)/
		))

		parenless_call_statement_raw_tail: do token.immediate(choice(
			/[ \t]+["'`][^\n]*/
			/[ \t]+[A-Zb-ce-np-z_$0-9!-][^@\n]*/
			/[ \t]+a(?:[^n@\n][^@\n]*|n(?:[^d@\n][^@\n]*)|d[A-Za-z0-9_$?-]+[^@\n]*)/
			/[ \t]+d(?:[^o@\n][^@\n]*)?/
			/[ \t]+do[A-Za-z0-9_$?-]+[^@\n]*/
			/[ \t]+o(?:[^rf@\n][^@\n]*|r[A-Za-z0-9_$?-]+[^@\n]*|f[A-Za-z0-9_$?-]+[^@\n]*)/
		))

		_parenless_gap: do token.immediate(/[ \t]+/)

		decorator_member_expression: do prec 'member', seq
			field 'object', choice
				alias($1.identifier, $1.decorator_identifier)
				alias($1.decorator_member_expression, $1.member_expression)
				alias($1.decorator_call_expression, $1.call_expression)
			'.'
			field('property', alias($1.identifier, $1.property_identifier))

		export_statement: do prec.right choice
			seq
				'export',
				choice
					seq('*', $1._from_clause),
					seq($1.namespace_export, $1._from_clause),
					seq($1.export_clause, $1._from_clause),
					$1.export_clause
				optional ';'
			seq
				repeat(field('decorator', $1.decorator))
				'export'
				choice
					field('declaration', $1.declaration)
					seq
						'default'
						choice
							field('declaration', $1.declaration)
							seq
								field('value', $1.expression_statement)
								optional ';'

		import_statement: do prec.right seq
			repeat(field('modifier', $1.method_modifier))
			'import'
			optional 'type'
			choice
				seq($1.import_clause, $1._from_clause)
				field('source', $1.string)
			optional ';'

		_from_clause: do seq
			"from"
			field('source', $1.string)

		if_statement: do seq
			choice('if', 'unless')
			field('condition', choice($1.lexical_declaration, $1.expression_statement))
			optional field('trailing_comment', $1.comment)
			field('consequence', $1._suite)
			repeat seq(
				repeat field('alternative_comment', $1.comment)
				field('alternative', $1.elif_clause)
			)
			optional seq(
				repeat field('alternative_comment', $1.comment)
				field('alternative', $1.else_clause)
			)

		elif_clause: do choice
			seq
				'elif'
				field('condition', choice($1.lexical_declaration, $1.expression_statement))
				optional field('trailing_comment', $1.comment)
				field('consequence', $1._suite)
			seq
				'else'
				'if'
				field('condition', choice($1.lexical_declaration, $1.expression_statement))
				optional field('trailing_comment', $1.comment)
				field('consequence', $1._suite)

		else_clause: do seq
			'else'
			field('consequence', choice($1._suite, $1._inline_statement))

		compile_condition_statement: do prec -1, seq(
			choice('if', 'unless')
			field('condition', $1.method_modifier)
		)

		for_statement: do seq
			'for'
			optional 'await'
			optional 'own'
			field 'left', choice(
				$1.typed_identifier
				$1.pattern
				seq(choice($1.typed_identifier, $1.pattern), ',', choice($1.typed_identifier, $1.pattern))
			)
			field 'operator', choice('in', 'of')
			field 'right', $1.expression_statement
			optional seq('when', field('condition', $1.expression_statement))
			optional field('trailing_comment', $1.comment)
			field('body', $1._suite)

		while_statement: do seq
			'while'
			field('condition', choice($1.update_condition_expression, $1.expression_statement))
			optional field('trailing_comment', $1.comment)
			field('body', $1._suite)

		update_condition_expression: do token(/[$#@A-Za-z_][A-Za-z0-9_$?.-]*(?:\+\+|--)[ \t]*(?:===|!==|==|!=|<=|>=|<|>)[ \t]*[^#\n]+/)

		try_statement: do seq
			'try'
			field('body', $1._suite)
			repeat field('handler', $1.catch_clause)
			optional field('finalizer', $1.finally_clause)

		catch_clause: do seq
			'catch'
			optional field('parameter', $1.pattern)
			field('body', $1._suite)

		finally_clause: do seq
			'finally'
			field('body', $1._suite)

		_tag_element: do choice
			$1.tag_element

		tag_fragment: do seq '<', '>'

		tag_element: do prec.right 1, seq
			'<'
			field 'head', choice
				$1.tag_reference
				$1.tag_dynamic_call
				$1.tag_name
				$1.tag_call
				$1.tag_interpolation
				$1.tag_style_block
				$1.tag_event
				$1.tag_modifier
				$1.tag_id
			repeat field 'part', choice
				$1.tag_call
				$1.tag_style_block
				$1.tag_reference
				$1.tag_event
				$1.tag_modifier
				$1.tag_id
				$1.tag_attribute
				$1.tag_raw
				$1.comment
			optional '/'
			'>'

		tag_name: do token(/[A-Za-z_][A-Za-z0-9_:-]*/)
		tag_dynamic_call: do token.immediate(/\([^>\n]+\)/)
		tag_call: do seq
			'('
			repeat choice
				$1.tag_call
				$1.tag_index
				$1.tag_interpolation
				$1.tag_string
				$1.tag_number
				$1.tag_reference
				$1.tag_value_identifier
				$1.tag_expr_operator
				$1.tag_expr_raw
			')'

		tag_index: do seq
			'['
			repeat choice
				$1.tag_call
				$1.tag_interpolation
				$1.tag_string
				$1.tag_number
				$1.tag_reference
				$1.tag_value_identifier
				$1.tag_expr_operator
				$1.tag_expr_raw
			']'

		tag_style_block: do seq
			'['
			repeat choice
				$1.tag_style_property
				$1.tag_style_modifier
				$1.tag_interpolation
				$1.tag_call
				$1.tag_string
				$1.tag_number
				$1.tag_reference
				$1.tag_style_value
				$1.tag_expr_operator
			']'

		tag_style_property: do prec.right seq
			field('name', $1.tag_style_property_name)
			':'
			field 'value', choice
				seq($1.tag_interpolation, optional field('unit', $1.tag_unit))
				$1.tag_call
				$1.tag_string
				$1.tag_style_function
				$1.tag_number
				$1.tag_reference
				$1.tag_style_value
				$1.tag_value_identifier

		tag_style_modifier: do seq
			choice('@', '.', '!')
			field('name', $1.tag_modifier_name)

		tag_event: do prec.right seq
			choice('@', ':')
			optional '!'
			field('name', $1.tag_modifier_name)
			repeat choice
				$1.tag_modifier
				$1.tag_call
			optional seq
				'='
				field('value', $1.tag_value)

		tag_modifier: do prec.right seq
			'.'
			optional '!'
			field('name', choice($1.tag_modifier_name, $1.tag_interpolation))
			optional $1.tag_call
			optional seq
				'='
				field('value', $1.tag_value)

		tag_reference: do seq
			choice('$', '%')
			optional field('name', $1.tag_modifier_name)

		tag_id: do seq
			'#'
			field('name', $1.tag_modifier_name)

		tag_attribute: do prec.right seq
			field('name', $1.tag_attribute_name)
			optional seq
				'='
				field('value', $1.tag_value)

		tag_value: do choice
			$1.tag_interpolation
			$1.tag_call
			$1.tag_string
			$1.tag_number
			$1.tag_reference
			$1.tag_value_identifier
			$1.tag_value_raw

		tag_interpolation: do seq
			'{'
			repeat choice
				$1.tag_call
				$1.tag_string
				$1.tag_number
				$1.tag_reference
				$1.tag_value_identifier
				$1.tag_expr_operator
				$1.tag_expr_raw
			'}'

		tag_attribute_name: do token(/[A-Za-z_:][A-Za-z0-9_:$.-]*/)
		tag_modifier_name: do token(/[A-Za-z_][A-Za-z0-9_-]*(?:\{[^}\n]*\})?/)
		tag_style_property_name: do token(/[$#@]?[A-Za-z_][A-Za-z0-9_$@!-]*|@@?[0-9]+[A-Za-z0-9_-]*/)
		tag_value_identifier: do token(/\$|[A-Za-z_][A-Za-z0-9_$?-]*/)
		tag_style_function: do token(/[A-Za-z_][A-Za-z0-9_-]*\([^)\]\n]*(?:\([^)\]\n]*\)[^)\]\n]*)*\)/)
		tag_string: do token(choice(seq('"', /[^"\n]*/, '"'), seq("'", /[^'\n]*/, "'"), seq('`', /[^`\n]*/, '`')))
		tag_number: do seq
			field('value', $1.tag_number_value)
			optional field('unit', $1.tag_unit)
		tag_number_value: do token(/(?:\d[\d_]*(\.\d[\d_]*)?|\.\d[\d_]*)/)
		tag_unit: do token.immediate(prec(1, /[A-Za-z%]+/))
		tag_expr_operator: do token(/[.,?:!+\-*\/<>=]+/)
		tag_style_value: do token(/#[A-Za-z0-9_][A-Za-z0-9_$%()-]*|[A-Za-z_][A-Za-z0-9_$%()-]*/)
		tag_value_raw: do token(/[^\s0-9>\]\)\(]+/)
		tag_expr_raw: do token(/[^\s\(\)\[\]\{\}"'`.,?:!+\-*\/<>=]+/)
		tag_raw: do token(/[^\s>\[\]\/.#$%@=()"'`]+/)

		continued_member_statement: do prec.right 4, seq(
			field('object', choice($1.bang_expression, $1.call_expression, $1.member_expression, $1.identifier))
			$1._indent
			repeat1 seq(
				$1.member_continuation
				optional $1._newline
			)
			$1._dedent
		)

		member_continuation: do token(/\.[^\n]+/)

		expression_statement: do choice
			$1.assignment_expression
			$1.augmented_assignment_expression
			$1.for_statement
			$1.arrow_function
			$1.ternary_expression
			$1.binary_expression
			$1.new_expression
			$1.type_cast_expression
			$1.unary_expression
			$1.primary_expression
			# $1.glimmer_template
			# $1._tag_element
			# $1.tag_fragment
			# $1.await_expression
			# $1.update_expression
			# $1.new_expression
			# $1.yield_expression

		update_statement: do prec.right 3, $1.update_expression

		unary_expression: do prec.right 8, seq(
			field('operator', choice('!', 'not', 'typeof', 'await', 'try', 'delete', '~', '-', '+')),
			field('argument', choice($1.new_expression, $1.assignment_expression, $1.augmented_assignment_expression, $1.unary_expression, $1.primary_expression))
		)

		new_expression: do choice
			$1.new_class_expression
			prec.right 'new', seq(
				'new'
				field('arguments', $1.arguments)
			)
			prec.right 9, seq(
				'new'
				field('constructor', choice($1.identifier, $1.member_expression, $1._tag_element))
				field('arguments', alias($1.initializer_object, $1.object))
			)
			prec.right 'new', seq(
				'new'
				field('constructor', choice($1.identifier, $1.member_expression, $1._tag_element))
				optional field('arguments', choice($1.arguments, $1.arrow_function))
			)

		new_class_expression: do prec.right 'new', seq(
			'new'
			'class'
			optional field('name', $1.class_name)
			optional($1.class_heritage)
			field('body', $1.new_class_body)
		)

		update_expression: do prec.left 'member', seq(
			field('argument', $1._update_argument)
			field('operator', $1.update_operator)
		)

		update_operator: do choice('++', '--')

		_update_argument: do choice(
			$1.member_expression
			$1.subscript_expression
			$1.identifier
			$1.private_property_identifier
			$1.at_property_identifier
		)

		binary_expression: do prec.left 4, seq(
			field('left', $1._binary_term)
			repeat1 seq(
				field('operator', $1.binary_operator)
				field('right', $1._binary_term)
			)
		)

		_binary_term: do choice(
			$1.assignment_expression
			$1.augmented_assignment_expression
			$1.new_expression
			$1.primary_expression
			$1.unary_expression
		)

		binary_operator: do choice('or', '||', '??', 'and', '&&', 'is', 'isnt', 'isa', '!isa', 'instanceof', 'in', 'of', '==', '!=', '===', '!==', '!&', '<', '<=', '>', '>=', '>>>', '>>', '<<', '|', '^', '&', '+', '-', '*', '/', '%', '**', '...')

		ternary_expression: do prec.right 1, seq(
			field('condition', $1.expression_statement)
			'?'
			field('consequence', $1.expression_statement)
			':'
			field('alternative', $1.expression_statement)
		)

		assignment_expression: do prec.right('assign', seq
			field('left', choice(
				$1.parenthesized_expression
				alias($1.type_cast_expression, $1.typed_identifier)
				$1._lhs_expression
			))
			field('operator', choice('=', '=?'))
			field('right', $1.expression_statement)
		)

		_augmented_assignment_lhs: do choice
			$1.member_expression
			$1.subscript_expression
			alias($1._reserved_identifier, $1.identifier)
			$1.identifier
			$1.private_property_identifier
			$1.at_property_identifier
			$1.parenthesized_expression


		parenthesized_expression: do seq
			'(',
			$1.expression_statement,
			')'

		augmented_assignment_expression: do prec.right 'assign', seq
			field('left', $1._augmented_assignment_lhs),
			field('operator', choice('+=?', '-=?', '*=?', '/=?', '%=?', '^=?', '&=?', '|=?', '~=?', '+=', '-=', '*=', '/=', '%=', '^=', '&=', '|=', '~=', '>>=', '>>>=', '<<=', '**=', '&&=', '||=', '??=')),
			field('right', $1.expression_statement)


		_identifier: do choice($1.undefined, $1.identifier)


		primary_expression: do choice(
			$1.subscript_expression
			$1.member_expression
			$1.shorthand_function
			$1.parenthesized_expression
			$1._identifier
			prec(-1, alias($1._reserved_identifier, $1.identifier))
			$1.private_property_identifier
			$1.at_property_identifier
			$1.placeholder
			prec(2, $1.method_modifier)
			$1.this
			$1.super
			$1.number
			$1.string
			$1.template_string
			$1.regex
			$1._tag_element
			$1.true
			$1.yes
			$1.no
			$1.false
			$1.null
			$1.import
			$1.object
			$1.array
			$1.function_declaration
			# $1.function
			# $1.arrow_function
			# $1.generator_function
			# $1.class
			# $1.meta_property
			$1.bang_expression
			$1.call_expression,
		)

		shorthand_function: do prec.right 5, seq(
			'&'
			repeat1 seq(
				choice('.', $1.optional_chain)
				field('property', alias($1.identifier, $1.property_identifier))
			)
		)

		bang_expression: do prec 'call', seq(
			field('function', choice(
				$1.member_expression
				$1.identifier
			))
			'!'
		)

		call_expression: do choice
			prec.right 'call', seq
				field('function', $1.primary_expression),
				field 'arguments', choice
					$1.arguments
					$1.arrow_function
					$1.template_string
					# $1.template_string
			prec.right 'member', seq
				field('function', $1.primary_expression)
				field('optional_chain', $1.optional_chain)
				field('arguments', $1.arguments)

		parenless_arguments: do prec.left seq
			commaSep1 choice(
				$1.expression_statement
				$1.spread_element
				$1.pair
			)
			$1._newline

		# template_string: do seq
		# 	'`'
		# 	repeat choice
		# 		$1._template_chars
		# 		$1.escape_sequence
		# 		$1.template_substitution
		# 	'`'

		object: do prec 'object', choice
			seq
				'{'
				commaSep optional choice
					$1.comment,
					$1.pair,
					$1.spread_element,
					$1.method_definition,
					alias
						choice($1.identifier, $1._reserved_identifier)
						$1.shorthand_property_identifier
				'}'
			seq
				$1._indent
				newlineCommaSep $1, choice
					$1.pair,
					$1.spread_element,
					$1.method_definition,
					alias
						choice($1.identifier, $1._reserved_identifier)
						$1.shorthand_property_identifier
				$1._dedent

			seq
				'{'
				$1._indent
				newlineCommaSep $1, choice
					$1.comment,
					$1.pair,
					$1.spread_element,
					$1.method_definition,
					alias
						choice($1.identifier, $1._reserved_identifier)
						$1.shorthand_property_identifier
				$1._dedent
				'}'

		initializer_object: do prec 'object', seq
			$1._indent
			repeat1 seq
				choice
					$1.comment
					$1._initializer_object_entry
				optional ','
				optional field('trailing_comment', $1.comment)
				$1._newline
			$1._dedent

		_initializer_object_entry: do choice
			$1.pair,
			$1.spread_element,
			$1.method_definition,
			alias
				choice($1.identifier, $1._reserved_identifier)
				$1.shorthand_property_identifier

		pair: do seq
			field('key', $1._property_name)
			':'
			field('value', $1.expression_statement)

		spread_element: do seq(choice('...', '*'), $1.expression_statement)


		declaration: do choice
			$1.function_declaration
			# $1.generator_function_declaration
			$1.class_declaration
			$1.tag_declaration
			$1.mixin_declaration
			$1.lexical_declaration
			$1.variable_declaration


		variable_declaration: do prec.left seq
			'var',
			commaSep1($1.variable_declarator),
			optional ";"

		lexical_declaration: do prec.left seq
			repeat(field('modifier', choice($1.class_modifier, $1.method_modifier, 'static')))
			field('kind', choice('let', 'const')),
			commaSep1($1.variable_declarator),
			optional ";"

		variable_declarator: do seq
			field('name', choice($1.typed_identifier, $1.identifier, $1._destructuring_pattern)),
			optional($1._initializer)

		function_declaration: do prec 1, seq
			'def'
			field('name', choice($1.identifier, alias($1.type_cast_expression, $1.typed_identifier), $1.decorated_method_name))
			optional field('parameters', $1.formal_parameters)
			field('body', $1.statement_block)

		_initializer: do seq
			'='
			field 'value', choice(
				alias($1.initializer_object, $1.object)
				$1.parenless_named_call_expression
				$1.parenless_member_call_expression
				$1.expression_statement
			)

		_field_initializer: do prec.right 1, seq
			'='
			field 'value', choice(
				$1.parenless_named_call_expression
				$1.parenless_member_call_expression
				$1.new_expression
				$1.assignment_expression
				$1.ternary_expression
				$1.unary_expression
				$1.primary_expression
			)

		parenless_named_call_expression: do prec.right 'call', seq(
			field 'function', choice($1.member_expression, $1.identifier)
			field 'arguments', $1.parenless_args
		)

		parenless_member_call_expression: do prec.right 'call', seq(
			field 'function', $1.member_expression
			field 'arguments', $1.parenless_call_tail
		)

		array: do choice
			seq
				'['
				commaSep optional choice
					$1.expression_statement
					$1.spread_element
				']'
			seq
				'['
				$1._indent
				repeat1 prec.left seq
					choice(
						$1.comment
						seq
							commaSep1 $1._array_element
							optional ','
							optional field('trailing_comment', $1.comment)
					)
					$1._newline
				$1._dedent
				']'

		_array_element: do choice
			$1.expression_statement
			$1.spread_element

		class_name: do seq(
			choice($1.identifier, $1.at_property_identifier)
			optional $1.type_parameters
		)

		class_declaration: do choice
			seq
				repeat(field('modifier', $1.class_modifier))
				'class'
				field('name', $1.class_name)
				optional($1.class_heritage)
				$1._newline
			seq
				# repeat(field('decorator', $1.decorator))
				repeat(field('modifier', $1.class_modifier))
				'class'
				field('name', $1.class_name)
				optional($1.class_heritage)
				field('body', $1.class_body)
				$1._dedent
				# optional($1._automatic_semicolon)

		class_heritage: do seq(field('extends', choice('<', '>')), $1._type)

		class_modifier: do prec(3, choice('global', 'local', 'extend'))

		tag_declaration: do prec 2, choice
			seq
				optional field('modifier', alias('extend', $1.class_modifier))
				'tag'
				field('name', $1.identifier)
				optional($1.class_heritage)
				$1._newline
			seq
				optional field('modifier', alias('extend', $1.class_modifier))
				'tag'
				field('name', $1.identifier)
				optional($1.class_heritage)
				field('body', $1.class_body)
				$1._dedent

		mixin_declaration: do choice
			seq
				'mixin'
				field('name', $1.identifier)
				optional($1.class_heritage)
				$1._newline
			seq
				'mixin'
				field('name', $1.identifier)
				optional($1.class_heritage)
				field('body', $1.class_body)
				$1._dedent

		class_body: do seq(
			$1._indent
			repeat $1._class_body_member
		)

		new_class_body: do seq(
			$1._indent
			repeat1 $1._class_body_member
			$1._dedent
		)

		_class_body_member: do choice(
				seq(field('member', $1.method_definition))
			# seq(field('member', $1.m_d))
			seq(field('member', $1.setter))
			seq(field('member', $1.getter))
			seq(field('member', $1.leading_decorated_field_definition))
			seq(field('member', $1.field_definition))
			seq(field('member', $1.mixin_application))
			seq(field('member', $1.css_statement))
			seq(field('member', $1.tag_statement))
			seq(field('member', alias($1.empty_comment, $1.comment)))
			seq(field('member', $1.comment))
			# field('member', $1.class_static_block)
			# field('template', $1.glimmer_template)
		)

		mixin_application: do prec 2, seq(
			'isa'
			field('value', choice(
				$1.identifier
				$1.member_expression
			))
		)

		getter: do prec 2, seq(
			repeat(field('decorator', $1.decorator))
			repeat(field('modifier', choice($1.method_modifier, 'declare')))
			optional('static')
			'get'
			field('name', $1._typed_property_name)
			optional field('trailing_comment', $1.comment)
			choice(
				field('body', $1.statement_block)
				$1._newline
			)
		)

		setter: do prec 2, seq(
			repeat(field('decorator', $1.decorator))
			repeat(field('modifier', choice($1.method_modifier, 'declare')))
			optional('static')
			'set'
			field('name', $1._typed_property_name)
			optional field('parameters', $1.formal_parameters)
			optional field('trailing_comment', $1.comment)
			field('body', $1.statement_block)
		)


		# m_d: do seq
		# 	optional('static')
		# 	'def'
		# 	field('name', $1._property_name)

		method_definition: do prec 1, seq(
			repeat(field('decorator', $1.decorator))
			repeat(field('modifier', choice($1.method_modifier, 'declare')))
			optional('static')
			'def'
			field('name', choice($1._typed_property_name, $1.decorated_method_name))
			optional field('parameters', $1.formal_parameters)
			optional field('trailing_comment', $1.comment)
			field('body', $1.statement_block)
		)

		field_definition: do prec.right 1, seq(
			# repeat(field('decorator', $1.decorator)),
			repeat(field('modifier', choice($1.method_modifier, 'declare')))
			optional('static'),
			optional 'prop'
			field('property', $1._typed_property_name),
			repeat(field('decorator', $1.decorator))
			optional($1._field_initializer)
			repeat(field('modifier', choice($1.method_modifier, 'and', 'or')))
			optional field('trailing_comment', $1.comment)
			optional field('body', $1.statement_block)
		)

		leading_decorated_field_definition: do prec.right 2, seq(
			repeat1(field('decorator', $1.decorator))
			repeat(field('modifier', choice($1.method_modifier, 'declare')))
			optional('static'),
			optional 'prop'
			field('property', $1._typed_property_name),
			repeat(field('decorator', $1.decorator))
			optional($1._field_initializer)
			repeat(field('modifier', choice($1.method_modifier, 'and', 'or')))
			optional field('trailing_comment', $1.comment)
			optional field('body', $1.statement_block)
		)

		decorated_field_statement: do prec.right 1, seq(
			repeat(field('modifier', choice($1.method_modifier, 'declare')))
			optional('static'),
			optional 'prop'
			field('property', $1._typed_property_name),
			repeat1(field('decorator', $1.decorator))
			optional($1._field_initializer)
			repeat(field('modifier', choice($1.method_modifier, 'and', 'or')))
			optional field('trailing_comment', $1.comment)
			optional field('body', $1.statement_block)
		)

		method_modifier: do token(/\$[a-zA-Z_][a-zA-Z\d_-]*\$/)

		_typed_property_name: do seq(
			$1._property_name
			optional seq(
				'\\'
				field('type', $1._type)
			)
		)

		decorated_method_name: do seq(
			'@'
			field('name', alias($1.identifier, $1.decorator_identifier))
			optional $1.type_parameters
			optional seq(
				'\\'
				field('type', $1._type)
			)
		)

		_statement_block: do seq
			$1._indent
			repeat($1.statement)
			$1._dedent

		arrow_function: do prec.left choice
			seq
				'do('
				alias
					seq
						optional seq
							commaSep1 $1._formal_parameter
							optional ','
					$1.formal_parameters
				')'
				optional $1.comment
				field 'body', choice($1._statement_block, $1._arrow_inline_body)
			prec.right 6, seq
				'do'
				field 'body', $1.binary_expression
			seq 'do', field 'body', choice
				$1._statement_block
				$1._arrow_inline_body

		statement_block: do choice(
			$1.arrow_function,
			$1._statement_block
		)

		formal_parameters: do prec 4, choice(
			seq('(', seq(commaSep1($1._formal_parameter), optional(',')) , ')')
			seq( commaSep1($1._formal_parameter), optional(','))
		)

		_formal_parameter: do choice(alias($1.type_cast_expression, $1.typed_parameter), $1.typed_parameter, $1.assignment_pattern, $1.assignment_expression, $1.pattern)

		typed_identifier: do seq(
			field('name', $1.identifier)
			'\\'
			field('type', $1._type)
		)

		typed_parameter: do seq(
			field('name', $1.pattern)
			'\\'
			field('type', $1._type)
		)

		type_cast_expression: do token(
			/#?[A-Za-z_$][A-Za-z0-9_$?-]*(?:\.[A-Za-z_$][A-Za-z0-9_$?-]*)*\\(?:[A-Za-z_$][A-Za-z0-9_.$|-]*(?:<[^>\n]+>)?(?:\[\])?\??|<[^>\n]+>\??|\[[^\]\n]+\]\??|\([^\n]*=>[^\n]+\)|\([^)\n]+\)|\{[^}\n]+\})/
		)


		# This negative dynamic precedence ensures that during error recovery,
		# unfinished constructs are generally treated as literal expressions,
		# not patterns.
		pattern: do prec.dynamic(-1, choice(
			$1._lhs_expression,
			$1.rest_pattern
			$1._destructuring_pattern
		))

		array_pattern: do seq
			'['
			commaSep optional choice
				$1.pattern
				$1.assignment_pattern
			']'


		assignment_pattern: do prec.right 2, seq(
			field('left', choice($1.typed_parameter, $1.pattern)),
			'=',
			field('right', $1.expression_statement)
		)

		_lhs_expression: do choice(
			$1.member_expression,
			$1.subscript_expression,
			$1._identifier,
			alias($1._reserved_identifier, $1.identifier),
			$1.private_property_identifier,
			$1.at_property_identifier,
		),

		rest_pattern: do prec.right(seq(
			'...',
			$1._lhs_expression
		)),

		object_pattern: do prec 'object', seq
			'{'
			commaSep optional choice
				$1.pair_pattern
				$1.rest_pattern
				$1.object_assignment_pattern
				alias
					choice($1.identifier, $1._reserved_identifier)
					$1.shorthand_property_identifier_pattern
			'}'

		pair_pattern: do seq
			field('key', $1._property_name),
			':',
			field('value', choice($1.pattern, $1.assignment_pattern))

		object_assignment_pattern: do seq
			field('left', choice(
				alias(choice($1._reserved_identifier, $1.identifier), $1.shorthand_property_identifier_pattern),
				$1._destructuring_pattern
			)),
			'=',
			field('right', $1.expression_statement)

		_destructuring_pattern: do choice
			$1.object_pattern,
			$1.array_pattern


		member_expression: do prec('member', seq(
			field('object', $1.primary_expression)
			choice('.', field('optional_chain', $1.optional_chain))
			field('property', choice(
				$1.private_property_identifier,
				$1.at_property_identifier,
				alias($1.identifier, $1.property_identifier))
			)
		))

		subscript_expression: do prec.right('member', seq(
			field('object', $1.primary_expression)
			optional(field('optional_chain', $1.optional_chain))
			'[', field('index', choice($1.update_expression, $1.expression_statement)), ']'
		))

		optional_chain: do ".."

		computed_property_name: do seq
			'['
			$1.expression_statement
			']'

		_type: do $1.type_reference

		type_reference: do token(choice(
			'?'
			/[A-Za-z_$\u0192][A-Za-z0-9_.$|\-\u0192]*(?:\[[^\]\n]+\])+\??/
			/[A-Za-z_$\u0192][A-Za-z0-9_.$|\-\u0192]*(?:<[^\n]+>)?(?:\[\])?\??/
			/<[^>\n]+>\??/
			/\[[^\]\n]+\]\??/
			/\([^()\n]*(?:\([^)\n]*\)[^()\n]*)*\)\??/
			/\([^)\n]+\)/
			/\{[^}\n]+\}/
		))

		type_parameters: do token.immediate(/<[^>\n]+>/)

		_property_name: do choice(
			alias(choice(
				$1.identifier,
				$1._reserved_identifier
				), $1.property_identifier),
			alias('static', $1.property_identifier),
			$1.private_property_identifier,
			$1.at_property_identifier,
			$1.string,
			$1.number,
			$1.computed_property_name
		)

		_reserved_identifier: do choice(
			'def'
			'get'
			'set'
			'global'
			'local'
			'extend'
			# 'async'
			# 'static'
			'export'
		)


		identifier: do
			const alpha = /[^\x00-\x1F\s\p{Zs}0-9:;`"'@#.,|^&<=>+\-*/\\%?!~()\[\]{}\uFEFF\u2060\u200B]|\\u[0-9a-fA-F]{4}|\\u\{[0-9a-fA-F]+\}/
			const alphanumeric = /[^\x00-\x1F\s\p{Zs}:;`"'@#.,|^&<=>+\-*/\\%?!~()\[\]{}\uFEFF\u2060\u200B]|\\u[0-9a-fA-F]{4}|\\u\{[0-9a-fA-F]+\}/
			token
				seq(
					alpha
					repeat seq optional('-'), alphanumeric
					optional '?'
				)
			# je identifiers
			# return token(seq(alpha, repeat(seq (alphanumeric)))

		private_property_identifier: do
			const alpha = /[^\x00-\x1F\s\p{Zs}0-9:;`"'@#.,|^&<=>+\-*/\\%?!~()\[\]{}\uFEFF\u2060\u200B]|\\u[0-9a-fA-F]{4}|\\u\{[0-9a-fA-F]+\}/
			const alphanumeric = /[^\x00-\x1F\s\p{Zs}:;`"'@#.,|^&<=>+\-*/\\%?!~()\[\]{}\uFEFF\u2060\u200B]|\\u[0-9a-fA-F]{4}|\\u\{[0-9a-fA-F]+\}/
			token
				seq(
					'#'
					optional '#'
					alpha
					repeat seq optional('-'), alphanumeric
					optional '?'
				)
			# je identifiers
			# return token(seq(alpha, repeat(seq (alphanumeric)))

		at_property_identifier: do
			const alpha = /[^\x00-\x1F\s\p{Zs}0-9:;`"'@#.,|^&<=>+\-*/\\%?!~()\[\]{}\uFEFF\u2060\u200B]|\\u[0-9a-fA-F]{4}|\\u\{[0-9a-fA-F]+\}/
			const alphanumeric = /[^\x00-\x1F\s\p{Zs}:;`"'@#.,|^&<=>+\-*/\\%?!~()\[\]{}\uFEFF\u2060\u200B]|\\u[0-9a-fA-F]{4}|\\u\{[0-9a-fA-F]+\}/
			token
				prec(-1, seq(
					'@'
					optional('@')
					alpha
					repeat seq optional('-'), alphanumeric
					optional '?'
				))

		placeholder: do prec(-1, '&')

		true: do 'true'
		false: do 'false'
		yes: do 'yes'
		no: do 'no'
		null: do 'null'
		this: do 'this'
		super: do 'super'
		import: do token('import')
		undefined: do 'undefined'


		unescaped_double_string_fragment: do token.immediate(prec(1, /[^"\\{\n]+/))

		unescaped_single_string_fragment: do token.immediate(prec(1, /[^'\\]+/))

		unescaped_triple_string_fragment: do token.immediate(prec(1, /[^"\\{\n]+/))

		unescaped_triple_single_string_fragment: do token.immediate(prec(1, /[^'\\]+/))

		unescaped_triple_template_string_fragment: do token.immediate(prec(1, /[^`\\{\n]+/))

		triple_double_quote_fragment: do token.immediate(/"{1,2}/)

		triple_single_quote_fragment: do token.immediate(/'{1,2}/)

		triple_template_quote_fragment: do token.immediate(/`{1,2}/)

		unescaped_template_string_fragment: do token.immediate(prec(1, /[^`\\{\n]+/))

		string_newline_fragment: do token.immediate(prec(1, /\n[^\S\n]*/))

		escape_sequence: do token.immediate seq
			'\\'
			choice
				/[^xu0-7]/
				/[0-7]{1,3}/
				/x[0-9a-fA-F]{2}/
				/u[0-9a-fA-F]{4}/
				/u\{[0-9a-fA-F]+\}/


		string: do choice(
			seq(
				'"""',
				repeat(choice(
					alias($1.string_newline_fragment, $1.string_fragment),
					alias($1.unescaped_triple_string_fragment, $1.string_fragment),
					alias($1.triple_double_quote_fragment, $1.string_fragment),
					$1.escape_sequence,
					$1.string_interpolation
				)),
				'"""'
			),
			seq(
				"'''",
				repeat(choice(
					alias($1.unescaped_triple_single_string_fragment, $1.string_fragment),
					alias($1.triple_single_quote_fragment, $1.string_fragment),
					$1.escape_sequence
				)),
				"'''"
			),
			seq(
				'"',
				repeat(choice(
					alias($1.string_newline_fragment, $1.string_fragment),
					alias($1.unescaped_double_string_fragment, $1.string_fragment),
					$1.escape_sequence,
					$1.string_interpolation
				)),
				'"'
			),
			seq(
				"'",
				repeat(choice(
					alias($1.unescaped_single_string_fragment, $1.string_fragment),
					$1.escape_sequence
				)),
				"'"
			)
		),

		string_interpolation: do prec 1, seq
			'{'
			optional field('expression', choice($1.interpolation_object, $1.update_expression, $1.parenless_call_expression, $1.expression_statement))
			'}'

		interpolation_object: do choice
			seq
				commaSep1 choice($1.pair, $1.spread_element)
				optional ','
			seq
				$1._indent
				newlineCommaSep $1, choice($1.pair, $1.spread_element)
				optional ','
				$1._dedent

		template_string: do choice(
			seq(
				'```',
				repeat(choice(
					alias($1.string_newline_fragment, $1.string_fragment),
					alias($1.unescaped_triple_template_string_fragment, $1.string_fragment),
					alias($1.triple_template_quote_fragment, $1.string_fragment),
					$1.escape_sequence,
					$1.string_interpolation
				)),
				'```'
			),
			seq(
				'`',
				repeat(choice(
					alias($1.string_newline_fragment, $1.string_fragment),
					alias($1.unescaped_template_string_fragment, $1.string_fragment),
					$1.escape_sequence,
					$1.string_interpolation
				)),
				'`'
			)
		)

		regex: do
			token seq(
				'/'
				repeat1 choice(
					/[^\/\\\[\n]+/,
					/\\./,
					seq('[', repeat(choice(/[^\]\\\n]+/, /\\./)), ']')
				)
				'/'
				optional(/[a-zA-Z]+/)
			)


		number: do
			const hex_literal = seq(choice("0x", "0X"), /[\da-fA-F](_?[\da-fA-F])*/)
			const decimal_digits = /\d(_?\d)*/
			const signed_integer = seq(optional(choice("-", "+")), decimal_digits)
			const exponent_part = seq(choice("e", "E"), signed_integer)
			const binary_literal = seq(choice("0b", "0B"), /[0-1](_?[0-1])*/)
			const octal_literal = seq(choice("0o", "0O"), /[0-7](_?[0-7])*/)

			const bigint_literal = seq
				choice(hex_literal, binary_literal, octal_literal, decimal_digits)
				"n"

			const decimal_integer_literal = choice
				"0"
				seq
					optional("0")
					/[1-9]/
					optional seq(optional("_"), decimal_digits)

			const decimal_literal = choice
				seq(decimal_integer_literal, '.', optional(decimal_digits), optional(exponent_part))
				seq('.', decimal_digits, optional(exponent_part))
				seq(decimal_integer_literal, exponent_part)
				seq(decimal_digits)
			const unit_literal = seq(decimal_literal, /[a-zA-Z%]+/)

			return token(choice(hex_literal, unit_literal, decimal_literal, binary_literal, octal_literal, bigint_literal))
		# _keyword_variable: do choice(

		# 	$1.true
		# 	$1.yes
		# 	$1.no
		# 	$1.false
		# 	$1.undefined
		# 	$1.null
		# )
		# _terminator: do choice(
		# 	"\n",
		# 	';'
		# )

		# _statement: do choice(
		# 	$1._simple_statements
		# 	$1._compound_statement
		# )

		# _compound_statement: do choice(
		# 	$1.if_statement
		# )
		# _expression: do "expression"
		_suite: do choice(
			# alias($1._simple_statement, $1.block) # this is for python's if a: b ?

			seq($1._indent, $1.block)
			# alias($1._newline, $1.block) # what is this one for?
		)

		block: do seq(
			repeat1 $1.statement
			$1._dedent
		)

		# _simple_statement: do choice(
		# 	$1.continue_statement
		# 	$1.comment
		# )

		# _simple_statements: do seq(
		# 	sep1 $1._simple_statement, SEMICOLON
		# 	optional SEMICOLON
		# 	$1._newline
		# )

		# continue_statement: do "continue"

		comment: do choice
			token(prec(10, /###([^#]|#[^#]|##[^#])*###/))
			token(prec(1, /#[ \t][^\n]*/))

		empty_comment: do seq('#', $1._newline)
