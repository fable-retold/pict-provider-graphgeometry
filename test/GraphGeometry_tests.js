const libChai = require('chai');
const libExpect = libChai.expect;

const libGraphGeometry = require('../source/GraphGeometry-Core.js');
const libProvider = require('../source/Pict-Provider-GraphGeometry.js');

suite
(
	'GraphGeometry-Core',
	function ()
	{
		let _Geo;

		setup
		(
			function ()
			{
				_Geo = new libGraphGeometry();
			}
		);

		suite
		(
			'getEdgeFromSide',
			function ()
			{
				test
				(
					'maps every position to its edge',
					function ()
					{
						libExpect(_Geo.getEdgeFromSide('left')).to.equal('left');
						libExpect(_Geo.getEdgeFromSide('left-top')).to.equal('left');
						libExpect(_Geo.getEdgeFromSide('left-bottom')).to.equal('left');
						libExpect(_Geo.getEdgeFromSide('right')).to.equal('right');
						libExpect(_Geo.getEdgeFromSide('right-top')).to.equal('right');
						libExpect(_Geo.getEdgeFromSide('right-bottom')).to.equal('right');
						libExpect(_Geo.getEdgeFromSide('top')).to.equal('top');
						libExpect(_Geo.getEdgeFromSide('top-left')).to.equal('top');
						libExpect(_Geo.getEdgeFromSide('top-right')).to.equal('top');
						libExpect(_Geo.getEdgeFromSide('bottom')).to.equal('bottom');
						libExpect(_Geo.getEdgeFromSide('bottom-left')).to.equal('bottom');
						libExpect(_Geo.getEdgeFromSide('bottom-right')).to.equal('bottom');
					}
				);

				test
				(
					'defaults unknown sides to right',
					function ()
					{
						libExpect(_Geo.getEdgeFromSide('garbage')).to.equal('right');
						libExpect(_Geo.getEdgeFromSide(undefined)).to.equal('right');
					}
				);
			}
		);

		suite
		(
			'sideDirection',
			function ()
			{
				test
				(
					'returns outward unit vectors per edge',
					function ()
					{
						libExpect(_Geo.sideDirection('left')).to.deep.equal({ dx: -1, dy: 0 });
						libExpect(_Geo.sideDirection('right')).to.deep.equal({ dx: 1, dy: 0 });
						libExpect(_Geo.sideDirection('top')).to.deep.equal({ dx: 0, dy: -1 });
						libExpect(_Geo.sideDirection('bottom')).to.deep.equal({ dx: 0, dy: 1 });
					}
				);

				test
				(
					'shares a vector across positions on the same edge',
					function ()
					{
						libExpect(_Geo.sideDirection('left-bottom')).to.deep.equal({ dx: -1, dy: 0 });
						libExpect(_Geo.sideDirection('top-right')).to.deep.equal({ dx: 0, dy: -1 });
					}
				);
			}
		);

		suite
		(
			'getEdgeCenter',
			function ()
			{
				let _Rect = { X: 10, Y: 20, Width: 100, Height: 40 };

				test
				(
					'computes the midpoint of each edge',
					function ()
					{
						libExpect(_Geo.getEdgeCenter(_Rect, 'left')).to.deep.equal({ x: 10, y: 40 });
						libExpect(_Geo.getEdgeCenter(_Rect, 'right')).to.deep.equal({ x: 110, y: 40 });
						libExpect(_Geo.getEdgeCenter(_Rect, 'top')).to.deep.equal({ x: 60, y: 20 });
						libExpect(_Geo.getEdgeCenter(_Rect, 'bottom')).to.deep.equal({ x: 60, y: 60 });
					}
				);

				test
				(
					'defaults to the right edge',
					function ()
					{
						libExpect(_Geo.getEdgeCenter(_Rect, 'nonsense')).to.deep.equal({ x: 110, y: 40 });
					}
				);
			}
		);

		suite
		(
			'getPortLocalPosition',
			function ()
			{
				test
				(
					'places a single right port on the right edge, centered in the body',
					function ()
					{
						let tmpPos = _Geo.getPortLocalPosition('right', 0, 1, 180, 80, 24);
						libExpect(tmpPos.x).to.equal(180);
						libExpect(tmpPos.y).to.be.closeTo(53.32, 0.01);
					}
				);

				test
				(
					'places a single left port on the left edge (x = 0)',
					function ()
					{
						let tmpPos = _Geo.getPortLocalPosition('left', 0, 1, 180, 80, 24);
						libExpect(tmpPos.x).to.equal(0);
						libExpect(tmpPos.y).to.be.closeTo(53.32, 0.01);
					}
				);

				test
				(
					'places a single top port on the top edge (y = 0), centered horizontally',
					function ()
					{
						let tmpPos = _Geo.getPortLocalPosition('top', 0, 1, 180, 80, 24);
						libExpect(tmpPos.x).to.be.closeTo(90, 0.01);
						libExpect(tmpPos.y).to.equal(0);
					}
				);

				test
				(
					'places a single bottom port on the bottom edge (y = height)',
					function ()
					{
						let tmpPos = _Geo.getPortLocalPosition('bottom', 0, 1, 180, 80, 24);
						libExpect(tmpPos.y).to.equal(80);
					}
				);

				test
				(
					'separates two ports on the same side',
					function ()
					{
						let tmpFirst = _Geo.getPortLocalPosition('right', 0, 2, 180, 120, 24);
						let tmpSecond = _Geo.getPortLocalPosition('right', 1, 2, 180, 120, 24);
						libExpect(tmpSecond.y).to.be.greaterThan(tmpFirst.y);
						libExpect(tmpSecond.y - tmpFirst.y).to.be.closeTo(16, 0.0001);
					}
				);
			}
		);

		suite
		(
			'_getZoneFromSide',
			function ()
			{
				test
				(
					'splits each edge into equal thirds',
					function ()
					{
						libExpect(_Geo._getZoneFromSide('left-top')).to.deep.equal({ start: 0.0, end: 0.333 });
						libExpect(_Geo._getZoneFromSide('left')).to.deep.equal({ start: 0.333, end: 0.667 });
						libExpect(_Geo._getZoneFromSide('left-bottom')).to.deep.equal({ start: 0.667, end: 1.0 });
					}
				);

				test
				(
					'returns the full range for unknown sides',
					function ()
					{
						libExpect(_Geo._getZoneFromSide('garbage')).to.deep.equal({ start: 0.0, end: 1.0 });
					}
				);
			}
		);

		suite
		(
			'_getZoneKeysForEdge',
			function ()
			{
				test
				(
					'lists the three zone keys per edge in order',
					function ()
					{
						libExpect(_Geo._getZoneKeysForEdge('left')).to.deep.equal(['left-top', 'left', 'left-bottom']);
						libExpect(_Geo._getZoneKeysForEdge('top')).to.deep.equal(['top-left', 'top', 'top-right']);
					}
				);
			}
		);

		suite
		(
			'_computeAdaptiveZone',
			function ()
			{
				test
				(
					'matches fixed thirds when all zones are equally occupied',
					function ()
					{
						// Adaptive zones use true proportions (1/3), not the rounded
						// 0.333 the fixed-zone table stores, so assert against thirds.
						let tmpCounts = { 'left-top': 1, 'left': 1, 'left-bottom': 1 };
						libExpect(_Geo._computeAdaptiveZone('left-top', tmpCounts).start).to.be.closeTo(0.0, 0.001);
						libExpect(_Geo._computeAdaptiveZone('left-top', tmpCounts).end).to.be.closeTo(1 / 3, 0.001);
						libExpect(_Geo._computeAdaptiveZone('left', tmpCounts).start).to.be.closeTo(1 / 3, 0.001);
						libExpect(_Geo._computeAdaptiveZone('left', tmpCounts).end).to.be.closeTo(2 / 3, 0.001);
						libExpect(_Geo._computeAdaptiveZone('left-bottom', tmpCounts).end).to.be.closeTo(1.0, 0.001);
					}
				);

				test
				(
					'expands a single occupied zone to the full edge',
					function ()
					{
						let tmpCounts = { 'left': 2 };
						let tmpZone = _Geo._computeAdaptiveZone('left', tmpCounts);
						libExpect(tmpZone.start).to.be.closeTo(0.0, 0.0001);
						libExpect(tmpZone.end).to.be.closeTo(1.0, 0.0001);
					}
				);

				test
				(
					'falls back to fixed zones when the edge has no ports',
					function ()
					{
						libExpect(_Geo._computeAdaptiveZone('left', {})).to.deep.equal({ start: 0.333, end: 0.667 });
					}
				);
			}
		);

		suite
		(
			'buildPortCountsBySide',
			function ()
			{
				test
				(
					'counts ports by their Side value',
					function ()
					{
						let tmpCounts = _Geo.buildPortCountsBySide([{ Side: 'left' }, { Side: 'left' }, { Side: 'right' }]);
						libExpect(tmpCounts).to.deep.equal({ left: 2, right: 1 });
					}
				);

				test
				(
					'infers a side from Direction when Side is absent',
					function ()
					{
						let tmpCounts = _Geo.buildPortCountsBySide([{ Direction: 'input' }, { Direction: 'output' }]);
						libExpect(tmpCounts).to.deep.equal({ left: 1, right: 1 });
					}
				);

				test
				(
					'returns an empty map for invalid input',
					function ()
					{
						libExpect(_Geo.buildPortCountsBySide(null)).to.deep.equal({});
						libExpect(_Geo.buildPortCountsBySide('not-an-array')).to.deep.equal({});
					}
				);
			}
		);

		suite
		(
			'computeMinimumNodeHeight',
			function ()
			{
				test
				(
					'returns 0 when there are no ports',
					function ()
					{
						libExpect(_Geo.computeMinimumNodeHeight([], 24)).to.equal(0);
						libExpect(_Geo.computeMinimumNodeHeight(null, 24)).to.equal(0);
					}
				);

				test
				(
					'sizes height from the busiest left/right edge',
					function ()
					{
						// left:1 -> 24 + 16 + 16*(1+1) = 72 ; right:2 -> 24 + 16 + 16*(2+1) = 88
						let tmpHeight = _Geo.computeMinimumNodeHeight([{ Side: 'left' }, { Side: 'right' }, { Side: 'right' }], 24);
						libExpect(tmpHeight).to.equal(88);
					}
				);

				test
				(
					'ignores top and bottom ports for height',
					function ()
					{
						libExpect(_Geo.computeMinimumNodeHeight([{ Side: 'top' }, { Side: 'bottom' }], 24)).to.equal(0);
					}
				);
			}
		);

		suite
		(
			'configurable spacing',
			function ()
			{
				test
				(
					'honors a custom MinPortSpacing',
					function ()
					{
						let tmpGeo = new libGraphGeometry({ MinPortSpacing: 24 });
						// left:1 -> 24 + 16 + 24*(1+1) = 88
						libExpect(tmpGeo.computeMinimumNodeHeight([{ Side: 'left' }], 24)).to.equal(88);
					}
				);
			}
		);
	}
);

suite
(
	'PictProvider-GraphGeometry (Fable wrapper)',
	function ()
	{
		let _Fable;
		let _Provider;

		setup
		(
			function ()
			{
				let libFable = require('fable');
				_Fable = new libFable({});
				_Provider = new libProvider(_Fable, {}, 'GraphGeometry-Provider-Test');
			}
		);

		test
		(
			'instantiates with the expected serviceType',
			function ()
			{
				libExpect(_Provider).to.be.an('object');
				libExpect(_Provider.serviceType).to.equal('PictProviderGraphGeometry');
			}
		);

		test
		(
			'delegates to the core',
			function ()
			{
				libExpect(_Provider.getEdgeFromSide('left-top')).to.equal('left');
				libExpect(_Provider.getEdgeCenter({ X: 0, Y: 0, Width: 100, Height: 50 }, 'right')).to.deep.equal({ x: 100, y: 25 });
				libExpect(_Provider.computeMinimumNodeHeight([{ Side: 'right' }, { Side: 'right' }], 24)).to.equal(88);
			}
		);

		test
		(
			'exposes the core class as a static export',
			function ()
			{
				libExpect(libProvider.GraphGeometry).to.equal(libGraphGeometry);
			}
		);
	}
);
