/* State machine for the GRC scenario. All words live in content.js. */
(function () {
    'use strict';

    var data = window.GRC_SCENARIO;
    var stage = document.getElementById('stage');

    var step = 0;
    var picks = {};

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }

    function renderChrome() {
        document.getElementById('eyebrow').textContent = data.intro.tag;
        document.getElementById('title').textContent = data.intro.title;
        document.getElementById('lead').textContent = data.intro.lead;
        document.getElementById('how').textContent = data.intro.how;
        document.getElementById('footnote').textContent = data.intro.reviewNote;

        var home = data.siteHome || '/';
        document.getElementById('brand').href = home;
        document.getElementById('back').href = home;

        var finished = step >= data.scenes.length;
        document.getElementById('topbar-meta').textContent = finished
            ? 'All ' + data.scenes.length + ' decisions'
            : 'Decision ' + (step + 1) + ' of ' + data.scenes.length;

        var progress = document.getElementById('progress');
        progress.textContent = '';
        for (var i = 0; i < data.scenes.length; i++) {
            progress.appendChild(el('span', i < step ? 'is-done' : ''));
        }
    }

    function chosenFor(scene) {
        var id = picks[scene.id];
        if (!id) return null;
        for (var i = 0; i < scene.options.length; i++) {
            if (scene.options[i].id === id) return scene.options[i];
        }
        return null;
    }

    function choose(scene, option) {
        picks[scene.id] = option.id;
        render();
        var panel = document.querySelector('.consequence');
        if (panel) {
            if (panel.focus) panel.focus({ preventScroll: true });
            if (panel.scrollIntoView && window.matchMedia && window.matchMedia('(max-width: 899px)').matches) {
                panel.scrollIntoView({ block: 'center', behavior: 'smooth' });
            }
        }
    }

    function next() {
        step += 1;
        render();
        var top = document.querySelector('.card');
        if (top && top.scrollIntoView) top.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }

    function renderScene(scene) {
        var card = el('article', 'card scene');
        var brief = el('div', 'brief');
        brief.appendChild(el('p', 'kicker', scene.kicker));
        brief.appendChild(el('h2', '', scene.title));
        brief.appendChild(el('p', 'body', scene.situation));
        card.appendChild(brief);

        var decide = el('div', 'decide');
        var chosen = chosenFor(scene);

        if (!chosen) {
            var group = el('div', 'options');
            group.setAttribute('role', 'group');
            group.setAttribute('aria-label', 'Your options');
            scene.options.forEach(function (option) {
                var button = el('button', 'option');
                button.type = 'button';
                button.appendChild(el('span', 'option-label', option.label));
                button.appendChild(el('span', 'option-chevron', '\u2192'));
                button.addEventListener('click', function () { choose(scene, option); });
                group.appendChild(button);
            });
            decide.appendChild(group);
        } else {
            var panel = el('div', 'consequence');
            panel.tabIndex = -1;
            panel.appendChild(el('p', 'chose-label', 'You chose'));
            panel.appendChild(el('p', 'chose', chosen.label));
            panel.appendChild(el('p', 'body', chosen.consequence));
            var why = el('p', 'why');
            why.appendChild(el('span', 'why-label', 'My read'));
            why.appendChild(document.createTextNode(chosen.why));
            panel.appendChild(why);
            panel.appendChild(el('p', 'status', chosen.status));

            var button = el('button', 'btn', step + 1 === data.scenes.length ? 'See the outcome' : 'Next decision');
            button.type = 'button';
            button.addEventListener('click', next);
            panel.appendChild(button);
            decide.appendChild(panel);
        }

        card.appendChild(decide);
        stage.appendChild(card);
    }

    function soundCount() {
        var count = 0;
        data.scenes.forEach(function (scene) {
            var chosen = chosenFor(scene);
            if (chosen && chosen.weight === 'sound') count += 1;
        });
        return count;
    }

    function renderEnding() {
        var sound = soundCount();
        var band = data.outcome.bands[data.outcome.bands.length - 1];
        for (var i = 0; i < data.outcome.bands.length; i++) {
            if (sound >= data.outcome.bands[i].min) { band = data.outcome.bands[i]; break; }
        }

        var card = el('article', 'card ending');

        var outcome = el('div', 'outcome');
        outcome.appendChild(el('p', 'kicker', data.outcome.heading + ' \u00b7 ' + sound + ' of ' + data.scenes.length + ' hold up'));
        var title = el('h2', 'outcome-title', band.title);
        outcome.appendChild(title);
        outcome.appendChild(el('p', 'body', band.body));
        card.appendChild(outcome);

        var grid = el('div', 'ending-grid');

        var left = el('div');
        left.appendChild(el('h3', 'subhead', data.recapHeading || 'Your decisions'));
        var recap = el('ol', 'recap');
        data.scenes.forEach(function (scene) {
            var chosen = chosenFor(scene);
            var item = el('li');
            item.appendChild(el('span', 'recap-title', scene.title));
            item.appendChild(el('span', 'recap-choice', chosen ? chosen.label : 'not decided'));
            recap.appendChild(item);
        });
        left.appendChild(recap);
        grid.appendChild(left);

        var right = el('div');
        right.appendChild(el('h3', 'subhead', data.lessons.heading));
        var list = el('ul', 'list');
        data.lessons.items.forEach(function (text) {
            list.appendChild(el('li', '', text));
        });
        right.appendChild(list);

        var note = el('div', 'note');
        note.appendChild(el('p', 'note-title', data.lessons.note.heading));
        note.appendChild(el('p', 'body', data.lessons.note.body));
        right.appendChild(note);
        grid.appendChild(right);

        card.appendChild(grid);

        var restart = el('button', 'btn ghost', 'Start again');
        restart.type = 'button';
        restart.addEventListener('click', function () {
            step = 0;
            picks = {};
            render();
            var hero = document.querySelector('.hero');
            if (hero && hero.scrollIntoView) hero.scrollIntoView({ block: 'start', behavior: 'smooth' });
        });
        card.appendChild(restart);

        stage.appendChild(card);
    }

    function render() {
        renderChrome();
        stage.textContent = '';
        if (step >= data.scenes.length) {
            renderEnding();
        } else {
            renderScene(data.scenes[step]);
        }
    }

    render();
}());
