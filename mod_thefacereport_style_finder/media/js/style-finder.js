(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  function el(doc, tag, props) {
    var node = doc.createElement(tag);
    if (props) {
      for (var key in props) {
        if (!Object.prototype.hasOwnProperty.call(props, key)) continue;
        var val = props[key];
        if (val === undefined || val === null || val === false) continue;
        if (key.indexOf('on') === 0 && typeof val === 'function') {
          node.addEventListener(key.slice(2), val);
        } else if (key === 'class') {
          node.className = String(val);
        } else {
          node.setAttribute(key, val === true ? '' : String(val));
        }
      }
    }
    for (var i = 3; i < arguments.length; i++) {
      appendChild(doc, node, arguments[i]);
    }
    return node;
  }

  function appendChild(doc, parent, child) {
    if (child === undefined || child === null || child === false) return;
    if (Array.isArray(child)) {
      for (var i = 0; i < child.length; i++) {
        appendChild(doc, parent, child[i]);
      }
      return;
    }
    if (typeof child === 'object' && child.nodeType) {
      parent.appendChild(child);
    } else {
      parent.appendChild(doc.createTextNode(String(child)));
    }
  }

  function svgEl(doc, tag, attrs, text) {
    var node = doc.createElementNS(SVG_NS, tag);
    for (var key in attrs) {
      if (Object.prototype.hasOwnProperty.call(attrs, key)) {
        node.setAttribute(key, String(attrs[key]));
      }
    }
    if (text) {
      node.textContent = text;
    }
    return node;
  }

  function buildDiagram(doc, questionKey) {
    var svg = svgEl(doc, 'svg', {
      viewBox: '0 0 120 150',
      'aria-hidden': 'true',
      class: 'tfrsf-joomla__diagram'
    });
    svg.appendChild(svgEl(doc, 'path', {
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 1.5,
      opacity: 0.45,
      d: 'M60 10 C88 10 100 32 99 62 C98 96 86 124 60 140 C34 124 22 96 21 62 C20 32 32 10 60 10 Z'
    }));

    function guide(x1, y1, x2, y2, label, dashed) {
      svg.appendChild(svgEl(doc, 'line', {
        x1: x1, y1: y1, x2: x2, y2: y2,
        stroke: dashed ? 'currentColor' : 'var(--tfrsf-accent)',
        'stroke-width': dashed ? 1.5 : 2.6,
        'stroke-dasharray': dashed ? '4 3' : 'none'
      }));
      svg.appendChild(svgEl(doc, 'text', {
        x: x1 === x2 ? x1 + 5 : x1 + 4,
        y: x1 === x2 ? 28 : y1 - 4,
        'font-size': 9,
        fill: 'currentColor'
      }, label));
    }

    if (questionKey === 'face_length') {
      guide(60, 10, 60, 140, 'length', false);
      guide(22, 66, 98, 66, 'width', true);
    } else if (questionKey === 'forehead') {
      guide(31, 34, 89, 34, 'forehead', false);
      guide(22, 66, 98, 66, 'cheekbones', true);
    } else if (questionKey === 'jaw_width') {
      guide(22, 66, 98, 66, 'cheekbones', true);
      guide(34, 108, 86, 108, 'jaw', false);
    } else {
      var paths = ['M24 88 C27 104 34 116 46 128', 'M96 88 C93 104 86 116 74 128'];
      for (var p = 0; p < paths.length; p++) {
        svg.appendChild(svgEl(doc, 'path', {
          fill: 'none',
          stroke: 'var(--tfrsf-accent)',
          'stroke-width': 3.5,
          'stroke-linecap': 'round',
          d: paths[p]
        }));
      }
      svg.appendChild(svgEl(doc, 'text', {
        x: 60, y: 112, 'font-size': 9, fill: 'currentColor', 'text-anchor': 'middle'
      }, 'jaw corners'));
    }
    return svg;
  }

  function resolveOutcome(catalog, answers) {
    if (!catalog || !catalog.outcomes || answers.length !== 4) return null;
    var match = catalog.outcomes[answers.join('')];
    if (!Array.isArray(match) || !match.length) return null;
    return {
      shape: match[0],
      runnerUp: match.length > 1 ? match[1] : null
    };
  }

  function mountWidget(root) {
    if (root.getAttribute('data-tfrsf-mounted') === '1') return;
    var app = root.querySelector('[data-tfrsf-app]');
    var dataEl = root.querySelector('[data-tfrsf-catalog]');
    if (!app || !dataEl) return;

    var catalog;
    try {
      catalog = JSON.parse(dataEl.textContent || '{}');
    } catch (e) {
      return;
    }
    if (!catalog || !catalog.styles || !Array.isArray(catalog.questions)) return;

    root.setAttribute('data-tfrsf-mounted', '1');
    var doc = root.ownerDocument;
    var defaultMode = root.getAttribute('data-default-mode') === 'browse' ? 'browse' : 'quiz';
    var defaultShape = root.getAttribute('data-default-shape') || 'oval';
    if (!catalog.styles[defaultShape]) defaultShape = 'oval';

    var state = {
      mode: defaultMode,
      answers: [],
      selectedShape: defaultShape,
      activeTab: 'eyewear', // 'eyewear' | 'hairstyles' | 'beard' | 'avoid'
      hairSubTab: 'women'
    };

    function renderModeBar() {
      return el(doc, 'div', { class: 'tfrsf-joomla__bar', role: 'tablist', 'aria-label': 'Style finder mode' },
        el(doc, 'button', {
          type: 'button',
          role: 'tab',
          class: 'tfrsf-joomla__chip',
          'aria-selected': state.mode === 'quiz' ? 'true' : 'false',
          onclick: function () {
            state.mode = 'quiz';
            render(false);
          }
        }, '4-Question Finder'),
        el(doc, 'button', {
          type: 'button',
          role: 'tab',
          class: 'tfrsf-joomla__chip',
          'aria-selected': state.mode === 'browse' ? 'true' : 'false',
          onclick: function () {
            state.mode = 'browse';
            render(false);
          }
        }, 'Browse 6 Shapes')
      );
    }

    function renderTabPanel(entry) {
      if (state.activeTab === 'eyewear') {
        var ew = entry.eyewear || {};
        return el(doc, 'section', { class: 'tfrsf-joomla__card', role: 'tabpanel' },
          el(doc, 'h4', { class: 'tfrsf-joomla__card-title' }, 'Eyewear frames to try'),
          el(doc, 'div', { class: 'tfrsf-joomla__pills' },
            (ew.best || []).map(function (frame) {
              return el(doc, 'span', { class: 'tfrsf-joomla__pill' }, frame);
            })
          ),
          el(doc, 'p', { class: 'tfrsf-joomla__body' }, ew.why || '')
        );
      }

      if (state.activeTab === 'hairstyles') {
        var hs = entry.hairstyles || {};
        var cuts = state.hairSubTab === 'men' ? (hs.men || []) : (hs.women || []);
        return el(doc, 'section', { class: 'tfrsf-joomla__card', role: 'tabpanel' },
          el(doc, 'h4', { class: 'tfrsf-joomla__card-title' }, 'Hairstyles to try'),
          el(doc, 'p', { class: 'tfrsf-joomla__body' }, hs.principle || ''),
          el(doc, 'div', { class: 'tfrsf-joomla__bar', role: 'tablist', 'aria-label': 'Hairstyle audience' },
            el(doc, 'button', {
              type: 'button',
              role: 'tab',
              class: 'tfrsf-joomla__chip',
              'aria-selected': state.hairSubTab === 'women' ? 'true' : 'false',
              onclick: function () {
                state.hairSubTab = 'women';
                render(false);
              }
            }, "Women's cuts"),
            el(doc, 'button', {
              type: 'button',
              role: 'tab',
              class: 'tfrsf-joomla__chip',
              'aria-selected': state.hairSubTab === 'men' ? 'true' : 'false',
              onclick: function () {
                state.hairSubTab = 'men';
                render(false);
              }
            }, "Men's cuts")
          ),
          el(doc, 'ul', { class: 'tfrsf-joomla__list' },
            cuts.map(function (cut) {
              return el(doc, 'li', null,
                el(doc, 'strong', null, cut.name + ': '),
                cut.why
              );
            })
          )
        );
      }

      if (state.activeTab === 'beard') {
        var bd = entry.beards || {};
        return el(doc, 'section', { class: 'tfrsf-joomla__card', role: 'tabpanel' },
          el(doc, 'h4', { class: 'tfrsf-joomla__card-title' }, 'Beard & grooming balance'),
          el(doc, 'p', { class: 'tfrsf-joomla__body' }, bd.goal || ''),
          el(doc, 'ul', { class: 'tfrsf-joomla__list' },
            (bd.best || []).map(function (style) {
              return el(doc, 'li', null,
                el(doc, 'strong', null, style.name + ': '),
                style.why
              );
            })
          )
        );
      }

      // 'avoid' tab
      var ewAvoid = (entry.eyewear && entry.eyewear.avoid) || [];
      var hsAvoid = (entry.hairstyles && entry.hairstyles.avoid) || [];
      var bdAvoid = (entry.beards && entry.beards.avoid) || '';
      return el(doc, 'section', { class: 'tfrsf-joomla__card', role: 'tabpanel' },
        el(doc, 'h4', { class: 'tfrsf-joomla__card-title' }, 'Styles that tend to work against this shape'),
        ewAvoid.length ? el(doc, 'div', { class: 'tfrsf-joomla__avoid-group' },
          el(doc, 'div', { class: 'tfrsf-joomla__avoid-label' }, 'Eyewear'),
          el(doc, 'ul', { class: 'tfrsf-joomla__list' },
            ewAvoid.map(function (item) { return el(doc, 'li', null, item); })
          )
        ) : null,
        hsAvoid.length ? el(doc, 'div', { class: 'tfrsf-joomla__avoid-group' },
          el(doc, 'div', { class: 'tfrsf-joomla__avoid-label' }, 'Hairstyles'),
          el(doc, 'ul', { class: 'tfrsf-joomla__list' },
            hsAvoid.map(function (item) { return el(doc, 'li', null, item); })
          )
        ) : null,
        bdAvoid ? el(doc, 'div', { class: 'tfrsf-joomla__avoid-group' },
          el(doc, 'div', { class: 'tfrsf-joomla__avoid-label' }, 'Beard'),
          el(doc, 'p', { class: 'tfrsf-joomla__body' }, bdAvoid)
        ) : null
      );
    }

    function renderShapeGuide(slug, runnerUp, fromQuiz) {
      var entry = catalog.styles[slug];
      if (!entry) return null;

      var noteText = fromQuiz
        ? (runnerUp && catalog.styles[runnerUp]
            ? 'Your four proportion answers also sit close to the ' + catalog.styles[runnerUp].label + ' profile.'
            : 'Closest match for your four proportion answers.')
        : 'Proportion styling guide for ' + entry.label.toLowerCase() + ' faces.';

      var heading = el(doc, 'h3', { class: 'tfrsf-joomla__result-heading' }, entry.label + ' face shape');

      var tabDefs = [
        { id: 'eyewear', label: 'Eyewear' },
        { id: 'hairstyles', label: 'Hairstyles' },
        { id: 'beard', label: 'Beard' },
        { id: 'avoid', label: 'Avoid' }
      ];

      var tabBar = el(doc, 'div', { class: 'tfrsf-joomla__tabs', role: 'tablist', 'aria-label': 'Style categories' },
        tabDefs.map(function (t) {
          return el(doc, 'button', {
            type: 'button',
            role: 'tab',
            class: 'tfrsf-joomla__tab',
            'data-tfrsf-tab': t.id,
            'aria-selected': state.activeTab === t.id ? 'true' : 'false',
            onclick: function () {
              state.activeTab = t.id;
              render(false);
            }
          }, t.label);
        })
      );

      var nodes = [
        heading,
        el(doc, 'p', { class: 'tfrsf-joomla__body' }, entry.description),
        el(doc, 'p', { class: 'tfrsf-joomla__muted' }, noteText),
        tabBar,
        renderTabPanel(entry)
      ];

      if (fromQuiz) {
        var actionChildren = [
          el(doc, 'button', {
            type: 'button',
            class: 'tfrsf-joomla__btn',
            onclick: function () {
              state.answers = [];
              render(true);
            }
          }, 'Start again'),
          el(doc, 'button', {
            type: 'button',
            class: 'tfrsf-joomla__link-btn',
            onclick: function () {
              state.answers.pop();
              render(true);
            }
          }, 'Change last answer')
        ];
        if (runnerUp && catalog.styles[runnerUp]) {
          actionChildren.push(
            el(doc, 'button', {
              type: 'button',
              class: 'tfrsf-joomla__link-btn',
              onclick: function () {
                state.mode = 'browse';
                state.selectedShape = runnerUp;
                render(false);
              }
            }, 'Compare with ' + catalog.styles[runnerUp].label)
          );
        }
        nodes.push(el(doc, 'div', { class: 'tfrsf-joomla__actions' }, actionChildren));
      }

      return { heading: heading, nodes: nodes };
    }

    function render(moveFocus) {
      app.innerHTML = '';
      app.appendChild(renderModeBar());

      var focusTarget = null;

      if (state.mode === 'browse') {
        var switcher = el(doc, 'div', { class: 'tfrsf-joomla__bar', role: 'tablist', 'aria-label': 'Face shapes' },
          catalog.shapeOrder.map(function (slug) {
            var item = catalog.styles[slug];
            return el(doc, 'button', {
              type: 'button',
              role: 'tab',
              class: 'tfrsf-joomla__chip',
              'data-tfrsf-shape': slug,
              'aria-selected': state.selectedShape === slug ? 'true' : 'false',
              onclick: function () {
                state.selectedShape = slug;
                render(false);
              }
            }, item.label);
          })
        );
        app.appendChild(switcher);

        var browseReport = renderShapeGuide(state.selectedShape, null, false);
        if (browseReport) {
          focusTarget = browseReport.heading;
          for (var b = 0; b < browseReport.nodes.length; b++) {
            app.appendChild(browseReport.nodes[b]);
          }
        }
      } else if (state.answers.length === catalog.questions.length) {
        var outcome = resolveOutcome(catalog, state.answers);
        if (outcome) {
          state.selectedShape = outcome.shape;
          var quizReport = renderShapeGuide(outcome.shape, outcome.runnerUp, true);
          if (quizReport) {
            focusTarget = quizReport.heading;
            for (var q = 0; q < quizReport.nodes.length; q++) {
              app.appendChild(quizReport.nodes[q]);
            }
          }
        }
      } else {
        var step = state.answers.length;
        var question = catalog.questions[step];
        var pct = Math.round(((step + 1) / catalog.questions.length) * 100);
        focusTarget = el(doc, 'h3', { class: 'tfrsf-joomla__question-title' }, question.title);

        app.appendChild(el(doc, 'div', { class: 'tfrsf-joomla__meta' },
          el(doc, 'span', null, 'Question ' + (step + 1) + ' of ' + catalog.questions.length),
          el(doc, 'span', null, '81 proportion paths · 100% offline')
        ));
        app.appendChild(el(doc, 'div', {
          class: 'tfrsf-joomla__track',
          role: 'progressbar',
          'aria-valuenow': step + 1,
          'aria-valuemin': 1,
          'aria-valuemax': catalog.questions.length
        }, el(doc, 'div', { class: 'tfrsf-joomla__fill', style: 'width:' + pct + '%' })));
        app.appendChild(focusTarget);
        app.appendChild(el(doc, 'div', { class: 'tfrsf-joomla__step' },
          buildDiagram(doc, question.key),
          el(doc, 'div', { class: 'tfrsf-joomla__options' },
            question.options.map(function (label, idx) {
              return el(doc, 'button', {
                type: 'button',
                class: 'tfrsf-joomla__option-btn',
                'data-tfrsf-option': idx,
                onclick: function () {
                  state.answers.push(idx);
                  render(true);
                }
              }, label);
            })
          )
        ));

        if (step > 0) {
          app.appendChild(el(doc, 'div', { class: 'tfrsf-joomla__actions' },
            el(doc, 'button', {
              type: 'button',
              class: 'tfrsf-joomla__link-btn',
              onclick: function () {
                state.answers.pop();
                render(true);
              }
            }, 'Back')
          ));
        }
      }

      if (moveFocus && focusTarget && typeof focusTarget.focus === 'function') {
        focusTarget.tabIndex = -1;
        focusTarget.focus();
      }
    }

    render(false);
  }

  function boot() {
    var nodes = document.querySelectorAll('[data-tfrsf-widget]');
    for (var i = 0; i < nodes.length; i++) {
      mountWidget(nodes[i]);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
