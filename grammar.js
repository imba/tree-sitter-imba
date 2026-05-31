
/*body*/
function newlineCommaSep(_,rule){

	return seq(
		rule,
		repeat(seq(
			// _._newline
						seq(optional(','),optional(_.comment),_._newline),
			rule
		))
	);
	// seq(rule, repeat(seq(seq(optional(","), _._newline), rule)))
};

function commaSep1(rule){

	return seq(rule,repeat(seq(",",rule)));
};

function commaSep(rule){

	return optional(commaSep1(rule));
};

function sep1(rule,separator){

	return seq(rule,repeat(seq(separator,rule)));
};

module.exports = grammar(
	{name: "imba",

	conflicts: function(_0) { return [
		[_0.call_expression,_0.program],
		[_0.call_expression,_0._statement_block],
		[_0.program,_0.statement_block],
		[_0._statement_block,_0.statement_block],
		[_0.call_expression,_0._initializer],
		[_0.decorator,_0.decorator_call_expression],
		[_0.arguments,_0.parenthesized_expression],

		[_0.primary_expression,_0._property_name],
		[_0.primary_expression,_0.parenless_named_call_expression],
		[_0.primary_expression,_0.rest_pattern],
		[_0.primary_expression,_0.pattern],
		[_0.array,_0.computed_property_name],
		[_0.array,_0.array_pattern],
		[_0.object,_0.object_pattern],
		[_0.assignment_expression,_0.pattern],
		[_0.assignment_expression,_0.object_assignment_pattern],
		[_0.declaration,_0.primary_expression],
		[_0.subscript_expression,_0.arrow_function],
		[_0.program,_0.subscript_expression],
		[_0.program,_0.bang_expression],
		[_0.primary_expression,_0.bang_expression],
		[_0.program,_0._binary_term],
		[_0._statement_block,_0.subscript_expression],
		[_0._statement_block,_0.bang_expression],
		[_0._statement_block,_0._binary_term],
		[_0._initializer,_0.subscript_expression],
		[_0._initializer,_0.bang_expression],
		[_0._initializer,_0._binary_term],
		[_0.lexical_declaration,_0.class_declaration],
		[_0.if_statement],
		[_0.assignment_expression,_0._binary_term],
		[_0.export_statement,_0._binary_term],
		[_0.call_expression,_0._binary_term],
		[_0.subscript_expression,_0._binary_term],[_0.bang_expression,_0._binary_term],
		[_0.member_expression,_0._binary_term],
		[_0.call_expression,_0.member_expression,_0.subscript_expression,_0._binary_term],
		[_0.augmented_assignment_expression,_0._binary_term],
		[_0.new_expression,_0.primary_expression],
		[_0.object,_0.interpolation_object],[_0.object,_0._array_element],
		[_0.object,_0._initializer_object_entry],
		[_0.function_declaration,_0.method_definition],
		[_0.import_statement,_0.decorated_field_statement]
	]; },

	externals: function(_0) { return [
		_0._newline,
		_0._indent,
		_0._dedent,
		_0.css_property_name,
		_0.css_selector,
		_0.css_value,
		_0.css_string,
		_0.css_number_value,
		_0.css_unit,
		_0.css_operator,
		_0.css_comment
	]; },
	/* supertypes:
		# an array of hidden rule names which should
		# be considered to be ‘supertypes’ in the generated node types file
		*/

	supertypes: function(_0) { return [
		_0.declaration,
		_0.expression_statement,
		_0.primary_expression,
		_0.pattern
	]; },


	/* inline
		# an array of rule names that should be automatically removed from the
		# grammar by replacing all of their usages with a copy of their definition.
		# This is useful for rules that are used in multiple places but for which
		# you don’t want to create syntax tree nodes at runtime.
		*/

	inline: function(_0) { return [
		_0._formal_parameter,
		_0.statement,
		_0.expression_statement,_0._identifier,
		_0._reserved_identifier,
		_0._tag_element,
		_0.tag_postfix_for,
		_0.tag_fragment_for_statement,
		_0._lhs_expression,
		_0._update_argument,
		_0.parenless_call_tail,
		_0.parenless_call_statement_tail,
		_0.update_operator
	]; },


	/* precedences
		# an array of array of strings, where each array of strings defines named precedence levels in descending order.
		# These names can be used in the prec functions to define precedence relative only to other names
		# in the array, rather than globally. Can only be used with parse precedence, not lexical precedence.
		*/

	precedences: function(_0) { return [
		[
			'member',
			'call'
		// 		$1.update_expression
		// 		'unary_void'
		// 		'binary_exp'
		// 		'binary_times'
		// 		'binary_plus'
		// 		'binary_shift'
		// 		'binary_compare'
		// 		'binary_relation'
		// 		'binary_equality'
		// 		'bitwise_and'
		// 		'bitwise_xor'
		// 		'bitwise_or'
		// 		'logical_and'
		// 		'logical_or'
		// 		'ternary'
		// 		$1.sequence_expression
		// 		$1.arrow_function
		],
		['assign',_0.primary_expression],
		['member','new','call',_0.expression_statement],
		['declaration','literal'],
		[_0.assignment_expression,_0.pattern],[_0.primary_expression,_0.statement_block,'object'],
		// [$1._inline_statement_block, $1.subscript_expression]
		[_0.import_statement,_0.import],
		[_0.export_statement,_0.primary_expression]
	]; },


	/* extras
		# an array of tokens that may appear anywhere in the language.
		# This is often used for whitespace and comments.
		# The default value of extras is to accept whitespace.
		# To control whitespace explicitly, specify extras: do [] in your grammar.
		*/

	extras: function() { return [
		// python whitespace
				// didn't test this yet
				/[\s\f\uFEFF\u2060\u200B]|\\\r?\n/
	// js whitespace
	// /[\s\p{Zs}\uFEFF\u2060\u200B]/
	]; },

	word: function(_0) { return _0.identifier; },


	rules: {
		program: function(_0) { return repeat(seq(_0.statement,optional(";"))); },

		debugger_statement: function() { return 'debugger'; },
		break_statement: function(_0) { return prec.right(2,seq('break',optional(_0.expression_statement))); },
		continue_statement: function(_0) { return prec.right(2,seq('continue',optional(_0.expression_statement))); },

		statement: function(_0) { return seq(
			choice(
				_0.comment,
				_0.export_statement,
				_0.import_statement,
				_0.debugger_statement,
				_0.postfix_control_statement,
				_0.postfix_condition_statement,
				_0.css_statement,
				_0.tag_statement,
				_0.decorated_field_statement,
				_0.continued_member_statement,
				_0.update_statement,
				_0.parenless_do_statement,
				_0.parenless_call_statement,
				_0.expression_statement,
				_0.declaration,
				_0.statement_block,

				_0.if_statement,
				_0.elif_clause,
				_0.else_clause,
				_0.compile_condition_statement,
				_0.for_statement,
				_0.while_statement,
				_0.try_statement,
				// $1.switch_statement
				// $1.for_in_statement
				// $1.do_statement
				// $1.with_statement

				_0.break_statement,
				_0.continue_statement,
				_0.return_statement,
				_0.throw_statement
			// $1.empty_statement
			// $1.labeled_statement
			),
			optional(_0.comment)
		); },

		_inline_statement: function(_0) { return prec.right(1,choice(
			_0.return_statement,
			_0.throw_statement,
			_0.break_statement,
			_0.continue_statement,
			_0.update_statement,
			_0.parenless_do_statement,
			_0.parenless_call_statement,
			_0.expression_statement
		)); },

		_arrow_inline_body: function(_0) { return prec.right(1,choice(
			_0.return_statement,
			_0.throw_statement,
			_0.break_statement,
			_0.continue_statement,
			prec(30,_0.expression_statement)
		)); },

		namespace_export: function(_0) { return seq(
			'*','as',_0._module_export_name
		); },

		_module_export_name: function(_0) { return choice(
			_0.identifier,
			_0.string
		); },

		export_clause: function(_0) { return seq(
			'{',
			commaSep(_0.export_specifier),
			optional(','),
			'}'
		); },

		export_specifier: function(_0) { return seq(
			field('name',_0._module_export_name),
			optional(seq(
				'as',
				field('alias',_0._module_export_name)
			))
		); },

		return_statement: function(_0) { return prec.right(2,seq(
			'return',
			optional(_0.expression_statement)
		)); },

		throw_statement: function(_0) { return prec.right(2,seq(
			'throw',
			optional(_0.expression_statement)
		)); },

		postfix_condition_statement: function(_0) { return prec.right(3,seq(
			field('body',choice(
				_0.assignment_expression,
				_0.augmented_assignment_expression,
				_0.call_expression,
				_0.bang_expression,
				_0.unary_expression,
				_0.primary_expression
			)),
			field('operator',choice('if','unless','while')),
			field('condition',_0.expression_statement),
			repeat(seq(
				field('condition_operator',_0.binary_operator),
				field('condition',_0._binary_term)
			))
		)); },

		postfix_control_statement: function(_0) { return choice(
			prec.right(5,seq(
				field('keyword','return'),
				field('operator','unless'),
				field('condition',_0.identifier),
				field('body',_0.tag_statement)
			)),
			prec.right(4,seq(
				field('keyword',choice('return','break','continue','throw')),
				optional(field('value',_0.expression_statement)),
				field('operator',choice('if','unless','while','until')),
				field('condition',choice(_0.lexical_declaration,_0.expression_statement)),
				repeat(seq(
					field('condition_operator',_0.binary_operator),
					field('condition',_0._binary_term)
				))
			))
		); },

		css_statement: function(_0) { return prec.right(4,seq(
			optional('global'),
			'css',
			repeat(field('selector',choice(_0.css_function,_0.css_selector,_0.css_operator,_0.css_property,_0.css_group,_0.css_number,_0.css_string,_0.css_interpolation,_0.css_value))),
			choice(
				field('body',_0.css_block),
				_0._newline
			)
		)); },

		css_block: function(_0) { return seq(
			_0._indent,
			repeat1(_0.css_rule),
			_0._dedent
		); },

		css_rule: function(_0) { return prec.right(choice(
			seq(
				repeat1(_0.css_part),
				field('body',_0.css_block)
			),
			seq(
				repeat1(_0.css_part),
				_0._newline
			)
		)); },

		css_part: function(_0) { return choice(
			_0.css_property,
			_0.css_function,
			alias(_0.tag_dynamic_call,_0.css_value),
			_0.css_group,
			_0.css_number,
			_0.css_string,
			_0.css_interpolation,
			_0.css_selector,
			_0.css_value,
			_0.css_operator,
			alias(_0.css_comment,_0.comment)
		); },

		css_property: function(_0) { return prec.right(seq(
			field('name',_0.css_property_name),
			':'
		)); },

		css_function: function(_0) { return prec(1,seq(
			field('name',choice(_0.css_value,_0.css_selector)),
			field('arguments',choice(
				_0.css_arguments,
				alias(_0.tag_dynamic_call,_0.css_arguments)
			))
		)); },

		css_arguments: function(_0) { return seq(
			'(',
			repeat(choice(
				_0.css_function,
				_0.css_group,
				_0.css_number,
				_0.css_string,
				_0.css_interpolation,
				_0.css_selector,
				_0.css_value,
				_0.css_operator
			)),
			')'
		); },

		css_group: function() { return token(/\([^)\n]*\)/); },

		css_interpolation: function() { return token(/\{[^}\n]*\}/); },

		css_number: function(_0) { return seq(
			field('value',_0.css_number_value),
			optional(field('unit',_0.css_unit))
		); },

		tag_statement: function(_0) { return prec.right(1,choice(
			_0.tag_fragment_for_statement,
			seq(
				_0.tag_fragment,
				optional(field('body',choice(_0._suite,_0.tag_statement,_0.expression_statement)))
			),
			seq(
				_0._tag_element,
				optional(field('body',choice(_0._suite,_0.tag_statement,_0.expression_statement))),
				optional(seq(
					field('operator',choice('if','unless')),
					field('condition',_0.expression_statement)
				))
			)
		)); },

		tag_postfix_for: function(_0) { return prec.right(2,seq(
			'for',
			field('tail',_0.parenless_call_statement_raw_tail)
		)); },

		tag_fragment_for_statement: function(_0) { return prec.right(2,seq(
			_0.tag_fragment,
			field('iterator',_0.tag_postfix_for),
			field('body',_0._suite)
		)); },

		decorator: function(_0) { return seq(
			'@',
			choice(
				alias(_0.identifier,_0.decorator_identifier),
				alias(_0.decorator_member_expression,_0.member_expression),
				alias(_0.decorator_call_expression,_0.call_expression)
			)
		); },

		import_clause: function(_0) { return choice(
			_0.namespace_import,
			_0.named_imports,
			seq(
				_0.identifier,
				optional(seq(
					',',
					choice(
						_0.namespace_import,
						_0.named_imports
					)
				))
			)
		); },

		namespace_import: function(_0) { return seq(
			"*","as",_0.identifier
		); },


		named_imports: function(_0) { return seq(
			'{',
			choice(
				seq(
					commaSep(_0.import_specifier),
					optional(',')
				),
				seq(
					_0._indent,
					repeat(seq(
						_0.import_specifier,
						optional(','),
						_0._newline
					)),
					_0._dedent
				)
			),
			'}'
		); },

		import_specifier: function(_0) { return choice(
			field('name',_0.identifier),
			seq(
				'@',
				field('name',alias(_0.identifier,_0.decorator_identifier))
			),
			seq(
				field('name',_0._module_export_name),
				'as',
				field('alias',_0.identifier)
			)
		); },

		decorator_call_expression: function(_0) { return prec('call',seq(
			field('function',choice(
				alias(_0.identifier,_0.decorator_identifier),
				alias(_0.decorator_member_expression,_0.member_expression)
			)),
			field('arguments',_0.arguments)
		)); },

		arguments: function(_0) { return seq(
			'(',
			commaSep(optional(choice(_0.pad_call_expression,_0.parenless_call_expression,_0.expression_statement,_0.spread_element,_0.pair))),
			')'
		); },

		parenless_args: function(_0) { return prec.left(seq(
			commaSep1(_0.parenless_pair),
			_0._newline
		)); },

		parenless_pair: function(_0) { return seq(
			field('key',choice(
				alias(choice(_0.identifier,_0._reserved_identifier),_0.property_identifier),
				_0.string,
				_0.number
			)),
			':',
			field('value',_0.expression_statement)
		); },

		parenless_call_statement: function(_0) { return prec.right(2,seq(
			optional(field('operator',choice('await','try'))),
			field('function',choice(_0.member_expression,_0.identifier)),
			field('arguments',_0.parenless_call_statement_tail)
		)); },

		parenless_do_statement: function(_0) { return prec.right(3,seq(
			optional(field('operator',choice('await','try'))),
			field('function',choice(_0.member_expression,_0.identifier)),
			field('arguments',_0.parenless_do_tail),
			field('body',_0._statement_block)
		)); },

		parenless_call_expression: function(_0) { return prec.right(6,seq(
			field('function',choice(_0.member_expression,_0.identifier)),
			field('arguments',_0.parenless_call_tail)
		)); },

		pad_call_expression: function(_0) { return prec.right(6,seq(
			field('function',alias('pad',_0.identifier)),
			_0._parenless_gap,
			field('argument',choice(
				_0.call_expression,
				_0.member_expression,
				_0.unary_expression
			))
		)); },

		parenless_call_tail: function(_0) { return choice(
			_0.parenless_call_raw_tail
		); },

		parenless_call_statement_tail: function(_0) { return choice(
			_0.parenless_call_statement_raw_tail
		); },

		parenless_do_tail: function() { return token.immediate(prec(1,/[ \t]+["'`][^#\n]*["'`][ \t]+do/)); },

		parenless_call_raw_tail: function() { return token.immediate(choice(
			/[ \t]+["'`][^\n]*/,
			/[ \t]+[A-Zb-ce-np-z_$0-9][^@#}\n)]*/,
			/[ \t]+a(?:[^n@#}\n)][^@#}\n)]*|n(?:[^d@#}\n)][^@#}\n)]*)|d[A-Za-z0-9_$?-]+[^@#}\n)]*)/,
			/[ \t]+d(?:[^o@#}\n)][^@#}\n)]*)?/,
			/[ \t]+do[A-Za-z0-9_$?-]+[^@#}\n)]*/,
			/[ \t]+o(?:[^rf@#}\n)][^@#}\n)]*|r[A-Za-z0-9_$?-]+[^@#}\n)]*|f[A-Za-z0-9_$?-]+[^@#}\n)]*)/
		)); },

		parenless_call_statement_raw_tail: function() { return token.immediate(choice(
			/[ \t]+["'`][^\n]*/,
			/[ \t]+[A-Zb-ce-np-z_$0-9!-][^@\n]*/,
			/[ \t]+a(?:[^n@\n][^@\n]*|n(?:[^d@\n][^@\n]*)|d[A-Za-z0-9_$?-]+[^@\n]*)/,
			/[ \t]+d(?:[^o@\n][^@\n]*)?/,
			/[ \t]+do[A-Za-z0-9_$?-]+[^@\n]*/,
			/[ \t]+o(?:[^rf@\n][^@\n]*|r[A-Za-z0-9_$?-]+[^@\n]*|f[A-Za-z0-9_$?-]+[^@\n]*)/
		)); },

		_parenless_gap: function() { return token.immediate(/[ \t]+/); },

		decorator_member_expression: function(_0) { return prec('member',seq(
			field('object',choice(
				alias(_0.identifier,_0.decorator_identifier),
				alias(_0.decorator_member_expression,_0.member_expression),
				alias(_0.decorator_call_expression,_0.call_expression)
			)),
			'.',
			field('property',alias(_0.identifier,_0.property_identifier))
		)); },

		export_statement: function(_0) { return prec.right(choice(
			seq(
				'export',
				choice(
					seq('*',_0._from_clause),
					seq(_0.namespace_export,_0._from_clause),
					seq(_0.export_clause,_0._from_clause),
					_0.export_clause
				),
				optional(';')
			),
			seq(
				repeat(field('decorator',_0.decorator)),
				'export',
				choice(
					field('declaration',_0.declaration),
					seq(
						'default',
						choice(
							field('declaration',_0.declaration),
							seq(
								field('value',_0.expression_statement),
								optional(';')
							)
						)
					)
				)
			)
		)); },

		import_statement: function(_0) { return prec.right(seq(
			repeat(field('modifier',_0.method_modifier)),
			'import',
			optional('type'),
			choice(
				seq(_0.import_clause,_0._from_clause),
				field('source',_0.string)
			),
			optional(';')
		)); },

		_from_clause: function(_0) { return seq(
			"from",
			field('source',_0.string)
		); },

		if_statement: function(_0) { return seq(
			choice('if','unless'),
			field('condition',choice(_0.lexical_declaration,_0.expression_statement)),
			optional(field('trailing_comment',_0.comment)),
			field('consequence',_0._suite),
			repeat(seq(
				repeat(field('alternative_comment',_0.comment)),
				field('alternative',_0.elif_clause)
			)),
			optional(seq(
				repeat(field('alternative_comment',_0.comment)),
				field('alternative',_0.else_clause)
			))
		); },

		elif_clause: function(_0) { return choice(
			seq(
				'elif',
				field('condition',choice(_0.lexical_declaration,_0.expression_statement)),
				optional(field('trailing_comment',_0.comment)),
				field('consequence',_0._suite)
			),
			seq(
				'else',
				'if',
				field('condition',choice(_0.lexical_declaration,_0.expression_statement)),
				optional(field('trailing_comment',_0.comment)),
				field('consequence',_0._suite)
			)
		); },

		else_clause: function(_0) { return seq(
			'else',
			field('consequence',choice(_0._suite,_0._inline_statement))
		); },

		compile_condition_statement: function(_0) { return prec(-1,seq(
			choice('if','unless'),
			field('condition',_0.method_modifier)
		)); },

		for_statement: function(_0) { return seq(
			'for',
			optional('await'),
			optional('own'),
			field('left',choice(
				_0.typed_identifier,
				_0.pattern,
				seq(choice(_0.typed_identifier,_0.pattern),',',choice(_0.typed_identifier,_0.pattern))
			)),
			field('operator',choice('in','of')),
			field('right',_0.expression_statement),
			optional(seq('when',field('condition',_0.expression_statement))),
			optional(field('trailing_comment',_0.comment)),
			field('body',_0._suite)
		); },

		while_statement: function(_0) { return seq(
			'while',
			field('condition',choice(_0.update_condition_expression,_0.expression_statement)),
			optional(field('trailing_comment',_0.comment)),
			field('body',_0._suite)
		); },

		update_condition_expression: function() { return token(/[$#@A-Za-z_][A-Za-z0-9_$?.-]*(?:\+\+|--)[ \t]*(?:===|!==|==|!=|<=|>=|<|>)[ \t]*[^#\n]+/); },

		try_statement: function(_0) { return seq(
			'try',
			field('body',_0._suite),
			repeat(field('handler',_0.catch_clause)),
			optional(field('finalizer',_0.finally_clause))
		); },

		catch_clause: function(_0) { return seq(
			'catch',
			optional(field('parameter',_0.pattern)),
			field('body',_0._suite)
		); },

		finally_clause: function(_0) { return seq(
			'finally',
			field('body',_0._suite)
		); },

		_tag_element: function(_0) { return choice(
			_0.tag_element
		); },

		tag_fragment: function() { return seq('<','>'); },

		tag_element: function(_0) { return prec.right(1,seq(
			'<',
			field('head',choice(
				_0.tag_reference,
				_0.tag_dynamic_call,
				_0.tag_name,
				_0.tag_call,
				_0.tag_interpolation,
				_0.tag_style_block,
				_0.tag_event,
				_0.tag_modifier,
				_0.tag_id
			)),
			repeat(field('part',choice(
				_0.tag_call,
				_0.tag_style_block,
				_0.tag_reference,
				_0.tag_event,
				_0.tag_modifier,
				_0.tag_id,
				_0.tag_attribute,
				_0.tag_raw,
				_0.comment
			))),
			optional('/'),
			'>'
		)); },

		tag_name: function() { return token(/[A-Za-z_][A-Za-z0-9_:-]*/); },
		tag_dynamic_call: function() { return token.immediate(/\([^>\n]+\)/); },
		tag_call: function(_0) { return seq(
			'(',
			repeat(choice(
				_0.tag_call,
				_0.tag_index,
				_0.tag_interpolation,
				_0.tag_string,
				_0.tag_number,
				_0.tag_reference,
				_0.tag_value_identifier,
				_0.tag_expr_operator,
				_0.tag_expr_raw
			)),
			')'
		); },

		tag_index: function(_0) { return seq(
			'[',
			repeat(choice(
				_0.tag_call,
				_0.tag_interpolation,
				_0.tag_string,
				_0.tag_number,
				_0.tag_reference,
				_0.tag_value_identifier,
				_0.tag_expr_operator,
				_0.tag_expr_raw
			)),
			']'
		); },

		tag_style_block: function(_0) { return seq(
			'[',
			repeat(choice(
				_0.tag_style_property,
				_0.tag_style_modifier,
				_0.tag_interpolation,
				_0.tag_call,
				_0.tag_string,
				_0.tag_number,
				_0.tag_reference,
				_0.tag_style_value,
				_0.tag_expr_operator
			)),
			']'
		); },

		tag_style_property: function(_0) { return prec.right(seq(
			field('name',_0.tag_style_property_name),
			':',
			field('value',choice(
				seq(_0.tag_interpolation,optional(field('unit',_0.tag_unit))),
				_0.tag_call,
				_0.tag_string,
				_0.tag_style_function,
				_0.tag_number,
				_0.tag_reference,
				_0.tag_style_value,
				_0.tag_value_identifier
			))
		)); },

		tag_style_modifier: function(_0) { return seq(
			choice('@','.','!'),
			field('name',_0.tag_modifier_name)
		); },

		tag_event: function(_0) { return prec.right(seq(
			choice('@',':'),
			optional('!'),
			field('name',_0.tag_modifier_name),
			repeat(choice(
				_0.tag_modifier,
				_0.tag_call
			)),
			optional(seq(
				'=',
				field('value',_0.tag_value)
			))
		)); },

		tag_modifier: function(_0) { return prec.right(seq(
			'.',
			optional('!'),
			field('name',choice(_0.tag_modifier_name,_0.tag_interpolation)),
			optional(_0.tag_call),
			optional(seq(
				'=',
				field('value',_0.tag_value)
			))
		)); },

		tag_reference: function(_0) { return seq(
			choice('$','%'),
			optional(field('name',_0.tag_modifier_name))
		); },

		tag_id: function(_0) { return seq(
			'#',
			field('name',_0.tag_modifier_name)
		); },

		tag_attribute: function(_0) { return prec.right(seq(
			field('name',_0.tag_attribute_name),
			optional(seq(
				'=',
				field('value',_0.tag_value)
			))
		)); },

		tag_value: function(_0) { return choice(
			_0.tag_interpolation,
			_0.tag_call,
			_0.tag_string,
			_0.tag_number,
			_0.tag_reference,
			_0.tag_value_identifier,
			_0.tag_value_raw
		); },

		tag_interpolation: function(_0) { return seq(
			'{',
			repeat(choice(
				_0.tag_call,
				_0.tag_string,
				_0.tag_number,
				_0.tag_reference,
				_0.tag_value_identifier,
				_0.tag_expr_operator,
				_0.tag_expr_raw
			)),
			'}'
		); },

		tag_attribute_name: function() { return token(/[A-Za-z_:][A-Za-z0-9_:$.-]*/); },
		tag_modifier_name: function() { return token(/[A-Za-z_][A-Za-z0-9_-]*(?:\{[^}\n]*\})?/); },
		tag_style_property_name: function() { return token(/[$#@]?[A-Za-z_][A-Za-z0-9_$@!-]*|@@?[0-9]+[A-Za-z0-9_-]*/); },
		tag_value_identifier: function() { return token(/\$|[A-Za-z_][A-Za-z0-9_$?-]*/); },
		tag_style_function: function() { return token(/[A-Za-z_][A-Za-z0-9_-]*\([^)\]\n]*(?:\([^)\]\n]*\)[^)\]\n]*)*\)/); },
		tag_string: function() { return token(choice(seq('"',/[^"\n]*/,'"'),seq("'",/[^'\n]*/,"'"),seq('`',/[^`\n]*/,'`'))); },
		tag_number: function(_0) { return seq(
			field('value',_0.tag_number_value),
			optional(field('unit',_0.tag_unit))
		); },
		tag_number_value: function() { return token(/(?:\d[\d_]*(\.\d[\d_]*)?|\.\d[\d_]*)/); },
		tag_unit: function() { return token.immediate(prec(1,/[A-Za-z%]+/)); },
		tag_expr_operator: function() { return token(/[.,?:!+\-*\/<>=]+/); },
		tag_style_value: function() { return token(/#[A-Za-z0-9_][A-Za-z0-9_$%()-]*|[A-Za-z_][A-Za-z0-9_$%()-]*/); },
		tag_value_raw: function() { return token(/[^\s0-9>\]\)\(]+/); },
		tag_expr_raw: function() { return token(/[^\s\(\)\[\]\{\}"'`.,?:!+\-*\/<>=]+/); },
		tag_raw: function() { return token(/[^\s>\[\]\/.#$%@=()"'`]+/); },

		continued_member_statement: function(_0) { return prec.right(4,seq(
			field('object',choice(_0.bang_expression,_0.call_expression,_0.member_expression,_0.identifier)),
			_0._indent,
			repeat1(seq(
				_0.member_continuation,
				optional(_0._newline)
			)),
			_0._dedent
		)); },

		member_continuation: function() { return token(/\.[^\n]+/); },

		expression_statement: function(_0) { return choice(
			_0.assignment_expression,
			_0.augmented_assignment_expression,
			_0.for_statement,
			_0.arrow_function,
			_0.ternary_expression,
			_0.binary_expression,
			_0.new_expression,
			_0.type_cast_expression,
			_0.unary_expression,
			_0.primary_expression
		// $1.glimmer_template
		// $1._tag_element
		// $1.tag_fragment
		// $1.await_expression
		// $1.update_expression
		// $1.new_expression
		// $1.yield_expression
		); },

		update_statement: function(_0) { return prec.right(3,_0.update_expression); },

		unary_expression: function(_0) { return prec.right(8,seq(
			field('operator',choice('!','not','typeof','await','try','delete','~','-','+')),
			field('argument',choice(_0.new_expression,_0.assignment_expression,_0.augmented_assignment_expression,_0.unary_expression,_0.primary_expression))
		)); },

		new_expression: function(_0) { return choice(
			_0.new_class_expression,
			prec.right('new',seq(
				'new',
				field('arguments',_0.arguments)
			)),
			prec.right(9,seq(
				'new',
				field('constructor',choice(_0.identifier,_0.member_expression,_0._tag_element)),
				field('arguments',alias(_0.initializer_object,_0.object))
			)),
			prec.right('new',seq(
				'new',
				field('constructor',choice(_0.identifier,_0.member_expression,_0._tag_element)),
				optional(field('arguments',choice(_0.arguments,_0.arrow_function)))
			))
		); },

		new_class_expression: function(_0) { return prec.right('new',seq(
			'new',
			'class',
			optional(field('name',_0.class_name)),
			optional(_0.class_heritage),
			field('body',_0.new_class_body)
		)); },

		update_expression: function(_0) { return prec.left('member',seq(
			field('argument',_0._update_argument),
			field('operator',_0.update_operator)
		)); },

		update_operator: function() { return choice('++','--'); },

		_update_argument: function(_0) { return choice(
			_0.member_expression,
			_0.subscript_expression,
			_0.identifier,
			_0.private_property_identifier,
			_0.at_property_identifier
		); },

		binary_expression: function(_0) { return prec.left(4,seq(
			field('left',_0._binary_term),
			repeat1(seq(
				field('operator',_0.binary_operator),
				field('right',_0._binary_term)
			))
		)); },

		_binary_term: function(_0) { return choice(
			_0.assignment_expression,
			_0.augmented_assignment_expression,
			_0.new_expression,
			_0.primary_expression,
			_0.unary_expression
		); },

		binary_operator: function() { return choice('or','||','??','and','&&','is','isnt','isa','!isa','instanceof','in','of','==','!=','===','!==','!&','<','<=','>','>=','>>>','>>','<<','|','^','&','+','-','*','/','%','**','...'); },

		ternary_expression: function(_0) { return prec.right(1,seq(
			field('condition',_0.expression_statement),
			'?',
			field('consequence',_0.expression_statement),
			':',
			field('alternative',_0.expression_statement)
		)); },

		assignment_expression: function(_0) { return prec.right('assign',seq(
			field('left',choice(
				_0.parenthesized_expression,
				alias(_0.type_cast_expression,_0.typed_identifier),
				_0._lhs_expression
			)),
			field('operator',choice('=','=?')),
			field('right',_0.expression_statement)
		)); },

		_augmented_assignment_lhs: function(_0) { return choice(
			_0.member_expression,
			_0.subscript_expression,
			alias(_0._reserved_identifier,_0.identifier),
			_0.identifier,
			_0.private_property_identifier,
			_0.at_property_identifier,
			_0.parenthesized_expression
		); },


		parenthesized_expression: function(_0) { return seq(
			'(',
			_0.expression_statement,
			')'
		); },

		augmented_assignment_expression: function(_0) { return prec.right('assign',seq(
			field('left',_0._augmented_assignment_lhs),
			field('operator',choice('+=?','-=?','*=?','/=?','%=?','^=?','&=?','|=?','~=?','+=','-=','*=','/=','%=','^=','&=','|=','~=','>>=','>>>=','<<=','**=','&&=','||=','??=')),
			field('right',_0.expression_statement)
		)); },


		_identifier: function(_0) { return choice(_0.undefined,_0.identifier); },


		primary_expression: function(_0) { return choice(
			_0.subscript_expression,
			_0.member_expression,
			_0.shorthand_function,
			_0.parenthesized_expression,
			_0._identifier,
			prec(-1,alias(_0._reserved_identifier,_0.identifier)),
			_0.private_property_identifier,
			_0.at_property_identifier,
			_0.placeholder,
			prec(2,_0.method_modifier),
			_0.this,
			_0.super,
			_0.number,
			_0.string,
			_0.template_string,
			_0.regex,
			_0._tag_element,
			_0.true,
			_0.yes,
			_0.no,
			_0.false,
			_0.null,
			_0.import,
			_0.object,
			_0.array,
			_0.function_declaration,
			// $1.function
			// $1.arrow_function
			// $1.generator_function
			// $1.class
			// $1.meta_property
			_0.bang_expression,
			_0.call_expression
		); },

		shorthand_function: function(_0) { return prec.right(5,seq(
			'&',
			repeat1(seq(
				choice('.',_0.optional_chain),
				field('property',alias(_0.identifier,_0.property_identifier))
			))
		)); },

		bang_expression: function(_0) { return prec('call',seq(
			field('function',choice(
				_0.member_expression,
				_0.identifier
			)),
			'!'
		)); },

		call_expression: function(_0) { return choice(
			prec.right('call',seq(
				field('function',_0.primary_expression),
				field('arguments',choice(
					_0.arguments,
					_0.arrow_function,
					_0.template_string
				// $1.template_string
				))
			)),
			prec.right('member',seq(
				field('function',_0.primary_expression),
				field('optional_chain',_0.optional_chain),
				field('arguments',_0.arguments)
			))
		); },

		parenless_arguments: function(_0) { return prec.left(seq(
			commaSep1(choice(
				_0.expression_statement,
				_0.spread_element,
				_0.pair
			)),
			_0._newline
		)); },

		// template_string: do seq
		// 	'`'
		// 	repeat choice
		// 		$1._template_chars
		// 		$1.escape_sequence
		// 		$1.template_substitution
		// 	'`'

		object: function(_0) { return prec('object',choice(
			seq(
				'{',
				commaSep(optional(choice(
					_0.comment,
					_0.pair,
					_0.spread_element,
					_0.method_definition,
					alias(
						choice(_0.identifier,_0._reserved_identifier),
						_0.shorthand_property_identifier
					)
				))),
				'}'
			),
			seq(
				_0._indent,
				newlineCommaSep(_0,choice(
					_0.pair,
					_0.spread_element,
					_0.method_definition,
					alias(
						choice(_0.identifier,_0._reserved_identifier),
						_0.shorthand_property_identifier
					)
				)),
				_0._dedent
			),

			seq(
				'{',
				_0._indent,
				newlineCommaSep(_0,choice(
					_0.comment,
					_0.pair,
					_0.spread_element,
					_0.method_definition,
					alias(
						choice(_0.identifier,_0._reserved_identifier),
						_0.shorthand_property_identifier
					)
				)),
				_0._dedent,
				'}'
			)
		)); },

		initializer_object: function(_0) { return prec('object',seq(
			_0._indent,
			repeat1(seq(
				choice(
					_0.comment,
					_0._initializer_object_entry
				),
				optional(','),
				optional(field('trailing_comment',_0.comment)),
				_0._newline
			)),
			_0._dedent
		)); },

		_initializer_object_entry: function(_0) { return choice(
			_0.pair,
			_0.spread_element,
			_0.method_definition,
			alias(
				choice(_0.identifier,_0._reserved_identifier),
				_0.shorthand_property_identifier
			)
		); },

		pair: function(_0) { return seq(
			field('key',_0._property_name),
			':',
			field('value',_0.expression_statement)
		); },

		spread_element: function(_0) { return seq(choice('...','*'),_0.expression_statement); },


		declaration: function(_0) { return choice(
			_0.function_declaration,
			// $1.generator_function_declaration
			_0.class_declaration,
			_0.tag_declaration,
			_0.mixin_declaration,
			_0.lexical_declaration,
			_0.variable_declaration
		); },


		variable_declaration: function(_0) { return prec.left(seq(
			'var',
			commaSep1(_0.variable_declarator),
			optional(";")
		)); },

		lexical_declaration: function(_0) { return prec.left(seq(
			repeat(field('modifier',choice(_0.class_modifier,_0.method_modifier,'static'))),
			field('kind',choice('let','const')),
			commaSep1(_0.variable_declarator),
			optional(";")
		)); },

		variable_declarator: function(_0) { return seq(
			field('name',choice(_0.typed_identifier,_0.identifier,_0._destructuring_pattern)),
			optional(_0._initializer)
		); },

		function_declaration: function(_0) { return prec(1,seq(
			'def',
			field('name',choice(_0.identifier,alias(_0.type_cast_expression,_0.typed_identifier),_0.decorated_method_name)),
			optional(field('parameters',_0.formal_parameters)),
			field('body',_0.statement_block)
		)); },

		_initializer: function(_0) { return seq(
			'=',
			field('value',choice(
				alias(_0.initializer_object,_0.object),
				_0.parenless_named_call_expression,
				_0.parenless_member_call_expression,
				_0.expression_statement
			))
		); },

		_field_initializer: function(_0) { return prec.right(1,seq(
			'=',
			field('value',choice(
				_0.parenless_named_call_expression,
				_0.parenless_member_call_expression,
				_0.new_expression,
				_0.assignment_expression,
				_0.ternary_expression,
				_0.unary_expression,
				_0.primary_expression
			))
		)); },

		parenless_named_call_expression: function(_0) { return prec.right('call',seq(
			field('function',choice(_0.member_expression,_0.identifier)),
			field('arguments',_0.parenless_args)
		)); },

		parenless_member_call_expression: function(_0) { return prec.right('call',seq(
			field('function',_0.member_expression),
			field('arguments',_0.parenless_call_tail)
		)); },

		array: function(_0) { return choice(
			seq(
				'[',
				commaSep(optional(choice(
					_0.expression_statement,
					_0.spread_element
				))),
				']'
			),
			seq(
				'[',
				_0._indent,
				repeat1(prec.left(seq(
					choice(
						_0.comment,
						seq(
							commaSep1(_0._array_element),
							optional(','),
							optional(field('trailing_comment',_0.comment))
						)
					),
					_0._newline
				))),
				_0._dedent,
				']'
			)
		); },

		_array_element: function(_0) { return choice(
			_0.expression_statement,
			_0.spread_element
		); },

		class_name: function(_0) { return seq(
			choice(_0.identifier,_0.at_property_identifier),
			optional(_0.type_parameters)
		); },

		class_declaration: function(_0) { return choice(
			seq(
				repeat(field('modifier',_0.class_modifier)),
				'class',
				field('name',_0.class_name),
				optional(_0.class_heritage),
				_0._newline
			),
			seq(
				// repeat(field('decorator', $1.decorator))
								repeat(field('modifier',_0.class_modifier)),
				'class',
				field('name',_0.class_name),
				optional(_0.class_heritage),
				field('body',_0.class_body),
				_0._dedent
			// optional($1._automatic_semicolon)
			)
		); },

		class_heritage: function(_0) { return seq(field('extends',choice('<','>')),_0._type); },

		class_modifier: function() { return prec(3,choice('global','local','extend')); },

		tag_declaration: function(_0) { return prec(2,choice(
			seq(
				optional(field('modifier',alias('extend',_0.class_modifier))),
				'tag',
				field('name',_0.identifier),
				optional(_0.class_heritage),
				_0._newline
			),
			seq(
				optional(field('modifier',alias('extend',_0.class_modifier))),
				'tag',
				field('name',_0.identifier),
				optional(_0.class_heritage),
				field('body',_0.class_body),
				_0._dedent
			)
		)); },

		mixin_declaration: function(_0) { return choice(
			seq(
				'mixin',
				field('name',_0.identifier),
				optional(_0.class_heritage),
				_0._newline
			),
			seq(
				'mixin',
				field('name',_0.identifier),
				optional(_0.class_heritage),
				field('body',_0.class_body),
				_0._dedent
			)
		); },

		class_body: function(_0) { return seq(
			_0._indent,
			repeat(_0._class_body_member)
		); },

		new_class_body: function(_0) { return seq(
			_0._indent,
			repeat1(_0._class_body_member),
			_0._dedent
		); },

		_class_body_member: function(_0) { return choice(
			seq(field('member',_0.method_definition)),
			// seq(field('member', $1.m_d))
			seq(field('member',_0.setter)),
			seq(field('member',_0.getter)),
			seq(field('member',_0.leading_decorated_field_definition)),
			seq(field('member',_0.field_definition)),
			seq(field('member',_0.mixin_application)),
			seq(field('member',_0.css_statement)),
			seq(field('member',_0.tag_statement)),
			seq(field('member',alias(_0.empty_comment,_0.comment))),
			seq(field('member',_0.comment))
		); },

		mixin_application: function(_0) { return prec(2,seq(
			'isa',
			field('value',choice(
				_0.identifier,
				_0.member_expression
			))
		)); },

		getter: function(_0) { return prec(2,seq(
			repeat(field('decorator',_0.decorator)),
			repeat(field('modifier',choice(_0.method_modifier,'declare'))),
			optional('static'),
			'get',
			field('name',_0._typed_property_name),
			optional(field('trailing_comment',_0.comment)),
			choice(
				field('body',_0.statement_block),
				_0._newline
			)
		)); },

		setter: function(_0) { return prec(2,seq(
			repeat(field('decorator',_0.decorator)),
			repeat(field('modifier',choice(_0.method_modifier,'declare'))),
			optional('static'),
			'set',
			field('name',_0._typed_property_name),
			optional(field('parameters',_0.formal_parameters)),
			optional(field('trailing_comment',_0.comment)),
			field('body',_0.statement_block)
		)); },


		// m_d: do seq
		// 	optional('static')
		// 	'def'
		// 	field('name', $1._property_name)

		method_definition: function(_0) { return prec(1,seq(
			repeat(field('decorator',_0.decorator)),
			repeat(field('modifier',choice(_0.method_modifier,'declare'))),
			optional('static'),
			'def',
			field('name',choice(_0._typed_property_name,_0.decorated_method_name)),
			optional(field('parameters',_0.formal_parameters)),
			optional(field('trailing_comment',_0.comment)),
			field('body',_0.statement_block)
		)); },

		field_definition: function(_0) { return prec.right(1,seq(
			// repeat(field('decorator', $1.decorator)),
						repeat(field('modifier',choice(_0.method_modifier,'declare'))),
			optional('static'),
			optional('prop'),
			field('property',_0._typed_property_name),
			repeat(field('decorator',_0.decorator)),
			optional(_0._field_initializer),
			repeat(field('modifier',choice(_0.method_modifier,'and','or'))),
			optional(field('trailing_comment',_0.comment)),
			optional(field('body',_0.statement_block))
		)); },

		leading_decorated_field_definition: function(_0) { return prec.right(2,seq(
			repeat1(field('decorator',_0.decorator)),
			repeat(field('modifier',choice(_0.method_modifier,'declare'))),
			optional('static'),
			optional('prop'),
			field('property',_0._typed_property_name),
			repeat(field('decorator',_0.decorator)),
			optional(_0._field_initializer),
			repeat(field('modifier',choice(_0.method_modifier,'and','or'))),
			optional(field('trailing_comment',_0.comment)),
			optional(field('body',_0.statement_block))
		)); },

		decorated_field_statement: function(_0) { return prec.right(1,seq(
			repeat(field('modifier',choice(_0.method_modifier,'declare'))),
			optional('static'),
			optional('prop'),
			field('property',_0._typed_property_name),
			repeat1(field('decorator',_0.decorator)),
			optional(_0._field_initializer),
			repeat(field('modifier',choice(_0.method_modifier,'and','or'))),
			optional(field('trailing_comment',_0.comment)),
			optional(field('body',_0.statement_block))
		)); },

		method_modifier: function() { return token(/\$[a-zA-Z_][a-zA-Z\d_-]*\$/); },

		_typed_property_name: function(_0) { return seq(
			_0._property_name,
			optional(seq(
				'\\',
				field('type',_0._type)
			))
		); },

		decorated_method_name: function(_0) { return seq(
			'@',
			field('name',alias(_0.identifier,_0.decorator_identifier)),
			optional(_0.type_parameters),
			optional(seq(
				'\\',
				field('type',_0._type)
			))
		); },

		_statement_block: function(_0) { return seq(
			_0._indent,
			repeat(_0.statement),
			_0._dedent
		); },

		arrow_function: function(_0) { return prec.left(choice(
			seq(
				'do(',
				alias(
					seq(
						optional(seq(
							commaSep1(_0._formal_parameter),
							optional(',')
						))
					),
					_0.formal_parameters
				),
				')',
				optional(_0.comment),
				field('body',choice(_0._statement_block,_0._arrow_inline_body))
			),
			prec.right(6,seq(
				'do',
				field('body',_0.binary_expression)
			)),
			seq('do',field('body',choice(
				_0._statement_block,
				_0._arrow_inline_body
			)))
		)); },

		statement_block: function(_0) { return choice(
			_0.arrow_function,
			_0._statement_block
		); },

		formal_parameters: function(_0) { return prec(4,choice(
			seq('(',seq(commaSep1(_0._formal_parameter),optional(',')),')'),
			seq(commaSep1(_0._formal_parameter),optional(','))
		)); },

		_formal_parameter: function(_0) { return choice(alias(_0.type_cast_expression,_0.typed_parameter),_0.typed_parameter,_0.assignment_pattern,_0.assignment_expression,_0.pattern); },

		typed_identifier: function(_0) { return seq(
			field('name',_0.identifier),
			'\\',
			field('type',_0._type)
		); },

		typed_parameter: function(_0) { return seq(
			field('name',_0.pattern),
			'\\',
			field('type',_0._type)
		); },

		type_cast_expression: function() { return token(
			/#?[A-Za-z_$][A-Za-z0-9_$?-]*(?:\.[A-Za-z_$][A-Za-z0-9_$?-]*)*\\(?:[A-Za-z_$][A-Za-z0-9_.$|-]*(?:<[^>\n]+>)?(?:\[\])?\??|<[^>\n]+>\??|\[[^\]\n]+\]\??|\([^\n]*=>[^\n]+\)|\([^)\n]+\)|\{[^}\n]+\})/
		); },


		// This negative dynamic precedence ensures that during error recovery,
		// unfinished constructs are generally treated as literal expressions,
		// not patterns.
		pattern: function(_0) { return prec.dynamic(-1,choice(
			_0._lhs_expression,
			_0.rest_pattern,
			_0._destructuring_pattern
		)); },

		array_pattern: function(_0) { return seq(
			'[',
			commaSep(optional(choice(
				_0.pattern,
				_0.assignment_pattern
			))),
			']'
		); },


		assignment_pattern: function(_0) { return prec.right(2,seq(
			field('left',choice(_0.typed_parameter,_0.pattern)),
			'=',
			field('right',_0.expression_statement)
		)); },

		_lhs_expression: function(_0) { return choice(
			_0.member_expression,
			_0.subscript_expression,
			_0._identifier,
			alias(_0._reserved_identifier,_0.identifier),
			_0.private_property_identifier,
			_0.at_property_identifier
		); },

		rest_pattern: function(_0) { return prec.right(seq(
			'...',
			_0._lhs_expression
		)); },

		object_pattern: function(_0) { return prec('object',seq(
			'{',
			commaSep(optional(choice(
				_0.pair_pattern,
				_0.rest_pattern,
				_0.object_assignment_pattern,
				alias(
					choice(_0.identifier,_0._reserved_identifier),
					_0.shorthand_property_identifier_pattern
				)
			))),
			'}'
		)); },

		pair_pattern: function(_0) { return seq(
			field('key',_0._property_name),
			':',
			field('value',choice(_0.pattern,_0.assignment_pattern))
		); },

		object_assignment_pattern: function(_0) { return seq(
			field('left',choice(
				alias(choice(_0._reserved_identifier,_0.identifier),_0.shorthand_property_identifier_pattern),
				_0._destructuring_pattern
			)),
			'=',
			field('right',_0.expression_statement)
		); },

		_destructuring_pattern: function(_0) { return choice(
			_0.object_pattern,
			_0.array_pattern
		); },


		member_expression: function(_0) { return prec('member',seq(
			field('object',_0.primary_expression),
			choice('.',field('optional_chain',_0.optional_chain)),
			field('property',choice(
				_0.private_property_identifier,
				_0.at_property_identifier,
				alias(_0.identifier,_0.property_identifier)
			))
		)); },

		subscript_expression: function(_0) { return prec.right('member',seq(
			field('object',_0.primary_expression),
			optional(field('optional_chain',_0.optional_chain)),
			'[',field('index',choice(_0.update_expression,_0.expression_statement)),']'
		)); },

		optional_chain: function() { return ".."; },

		computed_property_name: function(_0) { return seq(
			'[',
			_0.expression_statement,
			']'
		); },

		_type: function(_0) { return _0.type_reference; },

		type_reference: function() { return token(choice(
			'?',
			/[A-Za-z_$\u0192][A-Za-z0-9_.$|\-\u0192]*(?:\[[^\]\n]+\])+\??/,
			/[A-Za-z_$\u0192][A-Za-z0-9_.$|\-\u0192]*(?:<[^\n]+>)?(?:\[\])?\??/,
			/<[^>\n]+>\??/,
			/\[[^\]\n]+\]\??/,
			/\([^()\n]*(?:\([^)\n]*\)[^()\n]*)*\)\??/,
			/\([^)\n]+\)/,
			/\{[^}\n]+\}/
		)); },

		type_parameters: function() { return token.immediate(/<[^>\n]+>/); },

		_property_name: function(_0) { return choice(
			alias(choice(
				_0.identifier,
				_0._reserved_identifier
			),_0.property_identifier),
			alias('static',_0.property_identifier),
			_0.private_property_identifier,
			_0.at_property_identifier,
			_0.string,
			_0.number,
			_0.computed_property_name
		); },

		_reserved_identifier: function() { return choice(
			'def',
			'get',
			'set',
			'global',
			'local',
			'extend',
			// 'async'
			// 'static'
			'export'
		); },


		identifier: function() {

			const alpha = /[^\x00-\x1F\s\p{Zs}0-9:;`"'@#.,|^&<=>+\-*/\\%?!~()\[\]{}\uFEFF\u2060\u200B]|\\u[0-9a-fA-F]{4}|\\u\{[0-9a-fA-F]+\}/;
			const alphanumeric = /[^\x00-\x1F\s\p{Zs}:;`"'@#.,|^&<=>+\-*/\\%?!~()\[\]{}\uFEFF\u2060\u200B]|\\u[0-9a-fA-F]{4}|\\u\{[0-9a-fA-F]+\}/;
			return token(
				seq(
					alpha,
					repeat(seq(optional('-'),alphanumeric)),
					optional('?')
				)
			);
			// je identifiers
			// return token(seq(alpha, repeat(seq (alphanumeric)))
		},

		private_property_identifier: function() {

			const alpha = /[^\x00-\x1F\s\p{Zs}0-9:;`"'@#.,|^&<=>+\-*/\\%?!~()\[\]{}\uFEFF\u2060\u200B]|\\u[0-9a-fA-F]{4}|\\u\{[0-9a-fA-F]+\}/;
			const alphanumeric = /[^\x00-\x1F\s\p{Zs}:;`"'@#.,|^&<=>+\-*/\\%?!~()\[\]{}\uFEFF\u2060\u200B]|\\u[0-9a-fA-F]{4}|\\u\{[0-9a-fA-F]+\}/;
			return token(
				seq(
					'#',
					optional('#'),
					alpha,
					repeat(seq(optional('-'),alphanumeric)),
					optional('?')
				)
			);
			// je identifiers
			// return token(seq(alpha, repeat(seq (alphanumeric)))
		},

		at_property_identifier: function() {

			const alpha = /[^\x00-\x1F\s\p{Zs}0-9:;`"'@#.,|^&<=>+\-*/\\%?!~()\[\]{}\uFEFF\u2060\u200B]|\\u[0-9a-fA-F]{4}|\\u\{[0-9a-fA-F]+\}/;
			const alphanumeric = /[^\x00-\x1F\s\p{Zs}:;`"'@#.,|^&<=>+\-*/\\%?!~()\[\]{}\uFEFF\u2060\u200B]|\\u[0-9a-fA-F]{4}|\\u\{[0-9a-fA-F]+\}/;
			return token(
				prec(-1,seq(
					'@',
					optional('@'),
					alpha,
					repeat(seq(optional('-'),alphanumeric)),
					optional('?')
				))
			);
		},

		placeholder: function() { return prec(-1,'&'); },

		true: function() { return 'true'; },
		false: function() { return 'false'; },
		yes: function() { return 'yes'; },
		no: function() { return 'no'; },
		null: function() { return 'null'; },
		this: function() { return 'this'; },
		super: function() { return 'super'; },
		import: function() { return token('import'); },
		undefined: function() { return 'undefined'; },


		unescaped_double_string_fragment: function() { return token.immediate(prec(1,/[^"\\{\n]+/)); },

		unescaped_single_string_fragment: function() { return token.immediate(prec(1,/[^'\\]+/)); },

		unescaped_triple_string_fragment: function() { return token.immediate(prec(1,/[^"\\{\n]+/)); },

		unescaped_triple_single_string_fragment: function() { return token.immediate(prec(1,/[^'\\]+/)); },

		unescaped_triple_template_string_fragment: function() { return token.immediate(prec(1,/[^`\\{\n]+/)); },

		triple_double_quote_fragment: function() { return token.immediate(/"{1,2}/); },

		triple_single_quote_fragment: function() { return token.immediate(/'{1,2}/); },

		triple_template_quote_fragment: function() { return token.immediate(/`{1,2}/); },

		unescaped_template_string_fragment: function() { return token.immediate(prec(1,/[^`\\{\n]+/)); },

		string_newline_fragment: function() { return token.immediate(prec(1,/\n[^\S\n]*/)); },

		escape_sequence: function() { return token.immediate(seq(
			'\\',
			choice(
				/[^xu0-7]/,
				/[0-7]{1,3}/,
				/x[0-9a-fA-F]{2}/,
				/u[0-9a-fA-F]{4}/,
				/u\{[0-9a-fA-F]+\}/
			)
		)); },


		string: function(_0) { return choice(
			seq(
				'"""',
				repeat(choice(
					alias(_0.string_newline_fragment,_0.string_fragment),
					alias(_0.unescaped_triple_string_fragment,_0.string_fragment),
					alias(_0.triple_double_quote_fragment,_0.string_fragment),
					_0.escape_sequence,
					_0.string_interpolation
				)),
				'"""'
			),
			seq(
				"'''",
				repeat(choice(
					alias(_0.unescaped_triple_single_string_fragment,_0.string_fragment),
					alias(_0.triple_single_quote_fragment,_0.string_fragment),
					_0.escape_sequence
				)),
				"'''"
			),
			seq(
				'"',
				repeat(choice(
					alias(_0.string_newline_fragment,_0.string_fragment),
					alias(_0.unescaped_double_string_fragment,_0.string_fragment),
					_0.escape_sequence,
					_0.string_interpolation
				)),
				'"'
			),
			seq(
				"'",
				repeat(choice(
					alias(_0.unescaped_single_string_fragment,_0.string_fragment),
					_0.escape_sequence
				)),
				"'"
			)
		); },

		string_interpolation: function(_0) { return prec(1,seq(
			'{',
			optional(field('expression',choice(_0.interpolation_object,_0.update_expression,_0.parenless_call_expression,_0.expression_statement))),
			'}'
		)); },

		interpolation_object: function(_0) { return choice(
			seq(
				commaSep1(choice(_0.pair,_0.spread_element)),
				optional(',')
			),
			seq(
				_0._indent,
				newlineCommaSep(_0,choice(_0.pair,_0.spread_element)),
				optional(','),
				_0._dedent
			)
		); },

		template_string: function(_0) { return choice(
			seq(
				'```',
				repeat(choice(
					alias(_0.string_newline_fragment,_0.string_fragment),
					alias(_0.unescaped_triple_template_string_fragment,_0.string_fragment),
					alias(_0.triple_template_quote_fragment,_0.string_fragment),
					_0.escape_sequence,
					_0.string_interpolation
				)),
				'```'
			),
			seq(
				'`',
				repeat(choice(
					alias(_0.string_newline_fragment,_0.string_fragment),
					alias(_0.unescaped_template_string_fragment,_0.string_fragment),
					_0.escape_sequence,
					_0.string_interpolation
				)),
				'`'
			)
		); },

		regex: function() {

			return token(seq(
				'/',
				repeat1(choice(
					/[^\/\\\[\n]+/,
					/\\./,
					seq('[',repeat(choice(/[^\]\\\n]+/,/\\./)),']')
				)),
				'/',
				optional(/[a-zA-Z]+/)
			));
		},


		number: function() {

			const hex_literal = seq(choice("0x","0X"),/[\da-fA-F](_?[\da-fA-F])*/);
			const decimal_digits = /\d(_?\d)*/;
			const signed_integer = seq(optional(choice("-","+")),decimal_digits);
			const exponent_part = seq(choice("e","E"),signed_integer);
			const binary_literal = seq(choice("0b","0B"),/[0-1](_?[0-1])*/);
			const octal_literal = seq(choice("0o","0O"),/[0-7](_?[0-7])*/);

			const bigint_literal = seq(
				choice(hex_literal,binary_literal,octal_literal,decimal_digits),
				"n"
			);

			const decimal_integer_literal = choice(
				"0",
				seq(
					optional("0"),
					/[1-9]/,
					optional(seq(optional("_"),decimal_digits))
				)
			);

			const decimal_literal = choice(
				seq(decimal_integer_literal,'.',optional(decimal_digits),optional(exponent_part)),
				seq('.',decimal_digits,optional(exponent_part)),
				seq(decimal_integer_literal,exponent_part),
				seq(decimal_digits)
			);
			const unit_literal = seq(decimal_literal,/[a-zA-Z%]+/);

			return token(choice(hex_literal,unit_literal,decimal_literal,binary_literal,octal_literal,bigint_literal));
		},
		// _keyword_variable: do choice(

		// 	$1.true
		// 	$1.yes
		// 	$1.no
		// 	$1.false
		// 	$1.undefined
		// 	$1.null
		// )
		// _terminator: do choice(
		// 	"\n",
		// 	';'
		// )

		// _statement: do choice(
		// 	$1._simple_statements
		// 	$1._compound_statement
		// )

		// _compound_statement: do choice(
		// 	$1.if_statement
		// )
		// _expression: do "expression"
		_suite: function(_0) { return choice(
			// alias($1._simple_statement, $1.block) # this is for python's if a: b ?

						seq(_0._indent,_0.block)
		// alias($1._newline, $1.block) # what is this one for?
		); },

		block: function(_0) { return seq(
			repeat1(_0.statement),
			_0._dedent
		); },

		// _simple_statement: do choice(
		// 	$1.continue_statement
		// 	$1.comment
		// )

		// _simple_statements: do seq(
		// 	sep1 $1._simple_statement, SEMICOLON
		// 	optional SEMICOLON
		// 	$1._newline
		// )

		// continue_statement: do "continue"

		comment: function() { return choice(
			token(prec(10,/###([^#]|#[^#]|##[^#])*###/)),
			token(prec(1,/#[ \t][^\n]*/))
		); },

		empty_comment: function(_0) { return seq('#',_0._newline); }
	}}
);
