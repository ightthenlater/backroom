/* Queen Bean: shared data layer for the site (/queenbean) and the admin (/queenbean-admin).
   - Set QB.API to the deployed Worker URL to go live (menu, hours and requests in D1; events in Google Calendar).
   - While QB.API is empty, both pages run in demo mode: edits are saved in this browser only. */
(function () {
  var QB = (window.QB = window.QB || {});
  QB.API = ''; // e.g. 'https://queenbean-api.YOUR-SUBDOMAIN.workers.dev'
  QB.SUBSTACK = ''; // the Bean's Substack, e.g. 'https://queenbean.substack.com' (used for Subscribe and Write links)

  QB.CATS = { music: 'Music', poetry: 'Poetry', comedy: 'Comedy', family: 'Family', film: 'Film', art: 'Visual art' };

  QB.defaults = {
    menu: {
      "sections": [
        {
          "id": "breakfast",
          "name": "Breakfast",
          "items": [
            {
              "name": "Breakfast Burrito",
              "price": "13.49",
              "desc": "Egg, potato, onion, black beans, tomato, cheddar, choice of ham, bacon, sausage or soy chorizo. Served with Lorena's famous salsa."
            },
            {
              "name": "Breakfast Bowl",
              "price": "12.49",
              "desc": "Same fixins as the burrito, minus the tortilla. Served with sour cream and Lorena's famous salsa."
            },
            {
              "name": "Vegan Breakfast Bowl",
              "price": "12.99",
              "desc": "Scrambled JUST Egg, vegan cheese, potato, soy chorizo, tomato, black beans and Lorena's famous salsa.",
              "tag": "Vegan"
            },
            {
              "name": "Breakfast Sandwich",
              "price": "10.00",
              "desc": "Croissant or bagel, egg, cheese, choice of bacon, ham, sausage or soy chorizo. Add avocado 1.00."
            },
            {
              "name": "Lorena's Special Waffle",
              "price": "12.00",
              "desc": "Strawberries, bananas, homemade whipped cream, peanut buttery maple syrup."
            },
            {
              "name": "Avocado Toast",
              "price": "10.50",
              "desc": "Genova sourdough, cucumber, tomatoes, red onion, balsamic crema."
            },
            {
              "name": "Los Bagels Cucumbin",
              "price": "7.00",
              "desc": "Bagel with cream cheese, cucumber, Slug Slime (Los Bagels' special seasoning) and Larrupin mustard dill sauce, a Humboldt County favorite. Gluten-free bagel 1.00."
            },
            {
              "name": "Lorena's Cozy Oatmeal",
              "price": "8.00",
              "desc": "Slow-cooked oats, raisins, bananas, brown sugar, candied walnuts."
            },
            {
              "name": "Yogurt Parfait",
              "price": "7.99",
              "desc": "Greek honey yogurt, banana, berries, gluten-free granola, honey drizzle."
            },
            {
              "name": "Bagel",
              "price": "3.10",
              "desc": "Plain, everything, sesame seed or onion. Add cream cheese .75."
            }
          ]
        },
        {
          "id": "lunch",
          "name": "Lunch",
          "items": [
            {
              "name": "Cali Delight",
              "price": "11.99",
              "desc": "Genova honey wheat, ham, lettuce, tomato, onion, cheddar, mayo, Larrupin mustard dill sauce.",
              "group": "Sandwiches"
            },
            {
              "name": "Tuscano",
              "price": "11.99",
              "desc": "Genova ciabatta, turkey, provolone, rosemary olive oil, lettuce, olives, pepperoncini, tomato, herb mayo.",
              "group": "Sandwiches"
            },
            {
              "name": "Decadent Chicken Salad",
              "price": "11.99",
              "desc": "Genova sourdough, diced chicken, herb mayo, pine nuts, celery, lettuce, tomato, Lorena's homemade pesto.",
              "group": "Sandwiches"
            },
            {
              "name": "Euphoria Chicken Sandwich",
              "price": "12.99",
              "desc": "Lorena's homemade focaccia, chicken breast, melted Swiss, herb garlic mayo, tomatoes, onions, lettuce.",
              "group": "Sandwiches"
            },
            {
              "name": "Queen's BLT",
              "price": "10.99",
              "desc": "Genova sourdough, bacon, lettuce, tomato, avocado.",
              "group": "Sandwiches"
            },
            {
              "name": "Veggie del Sol",
              "price": "10.99",
              "desc": "Genova honey whole wheat, whipped cream cheese, sprouts, avocado, cucumber, roasted red pepper, red onion, herb mayo.",
              "group": "Sandwiches",
              "tag": "Vegan option"
            },
            {
              "name": "Caesar Salad",
              "price": "10.00",
              "desc": "Romaine, sun-dried tomatoes, dressing, house-made croutons. Add diced chicken 2.00.",
              "group": "Salads"
            },
            {
              "name": "Deva's Toss",
              "price": "12.50",
              "desc": "Diced chicken breast, bacon, bleu cheese, tomato, black and green olives, fresh greens, homemade croutons, creamy vinaigrette.",
              "group": "Salads"
            },
            {
              "name": "Cheesy Potato",
              "price": "6.75",
              "desc": "Potatoes, bacon, celery, onions, spring onion, homemade croutons.",
              "group": "Soup of the day",
              "tag": "Tuesday"
            },
            {
              "name": "Minestrone",
              "price": "6.75",
              "desc": "Penne, kidney beans, carrots, celery, potato.",
              "group": "Soup of the day",
              "tag": "Wednesday"
            },
            {
              "name": "Taco Soup",
              "price": "6.75",
              "desc": "Beef, beans, tomatoes, cheese, tortilla, sour cream.",
              "group": "Soup of the day",
              "tag": "Thursday"
            },
            {
              "name": "Clam Chowder",
              "price": "6.75",
              "desc": "Potatoes, bacon, clams, celery, onions.",
              "group": "Soup of the day",
              "tag": "Friday"
            },
            {
              "name": "Taco Soup",
              "price": "6.75",
              "desc": "Beef, beans, tomatoes, cheese, tortilla, sour cream.",
              "group": "Soup of the day",
              "tag": "Saturday & Sunday"
            }
          ]
        },
        {
          "id": "coffee",
          "name": "Coffee",
          "items": [
            {
              "name": "House Drip Coffee",
              "price": "4.00 / 4.40 / 4.55",
              "group": "Espresso bar",
              "sizes": "12 oz / 16 oz / 20 oz"
            },
            {
              "name": "Latte",
              "price": "5.00 / 5.25 / 5.50",
              "group": "Espresso bar",
              "sizes": "12 oz / 16 oz / 20 oz"
            },
            {
              "name": "Americano",
              "price": "5.00 / 5.25 / 5.50",
              "group": "Espresso bar",
              "sizes": "12 oz / 16 oz / 20 oz"
            },
            {
              "name": "Flat White",
              "price": "5.55 / 6.20 / 6.70",
              "group": "Espresso bar",
              "sizes": "12 oz / 16 oz / 20 oz"
            },
            {
              "name": "Cappuccino",
              "price": "5.55",
              "group": "Espresso bar",
              "sizes": "12 oz"
            },
            {
              "name": "Cubano",
              "price": "5.75",
              "group": "Espresso bar",
              "sizes": "8 oz"
            },
            {
              "name": "Maple Cardamom Latte",
              "price": "5.65 / 6.20 / 6.75",
              "desc": "Organic maple syrup, cardamom, milk, espresso.",
              "group": "Signature drinks",
              "sizes": "12 oz / 16 oz / 20 oz"
            },
            {
              "name": "Azteca Mocha",
              "price": "5.65 / 6.20 / 6.75",
              "desc": "Mexican chocolate, espresso, cayenne.",
              "group": "Signature drinks",
              "sizes": "12 oz / 16 oz / 20 oz"
            },
            {
              "name": "Midwest Mocha",
              "price": "5.65 / 6.20 / 6.75",
              "desc": "White chocolate, caramel, hazelnut, espresso.",
              "group": "Signature drinks",
              "sizes": "12 oz / 16 oz / 20 oz"
            },
            {
              "name": "Geneva",
              "price": "5.65 / 6.20 / 6.75",
              "desc": "Chocolate, mint, toasted marshmallow, espresso.",
              "group": "Signature drinks",
              "sizes": "12 oz / 16 oz / 20 oz"
            },
            {
              "name": "Chai Latte",
              "price": "5.65 / 6.20 / 6.75",
              "desc": "Cardamom, cinnamon, ginger, cloves.",
              "group": "Signature drinks",
              "sizes": "12 oz / 16 oz / 20 oz"
            },
            {
              "name": "Brown Sugar Oatmilk Sheikh'n Espresso",
              "price": "5.65 / 6.20 / 6.75",
              "desc": "Brown sugar syrup, oat milk, espresso.",
              "group": "Signature drinks",
              "sizes": "12 oz / 16 oz / 20 oz"
            },
            {
              "name": "Queen's Matcha",
              "price": "5.65 / 6.20 / 6.75",
              "desc": "Matcha, honey, almond milk, lavender syrup.",
              "group": "Signature drinks",
              "sizes": "12 oz / 16 oz / 20 oz"
            }
          ]
        },
        {
          "id": "cold",
          "name": "Cold drinks",
          "items": [
            {
              "name": "Hibiscus Rose",
              "price": "4.75",
              "group": "Iced teas",
              "sizes": "20 oz"
            },
            {
              "name": "Pomegranate Green",
              "price": "4.75",
              "group": "Iced teas",
              "sizes": "20 oz"
            },
            {
              "name": "Deva's Mango",
              "price": "4.75",
              "group": "Iced teas",
              "sizes": "20 oz"
            },
            {
              "name": "Mocha",
              "price": "6.75",
              "group": "Frappes",
              "sizes": "20 oz"
            },
            {
              "name": "White Mocha",
              "price": "6.75",
              "group": "Frappes",
              "sizes": "20 oz"
            },
            {
              "name": "Caramel",
              "price": "6.75",
              "group": "Frappes",
              "sizes": "20 oz"
            },
            {
              "name": "PB Cocoa",
              "price": "6.75",
              "group": "Frappes",
              "sizes": "20 oz"
            },
            {
              "name": "Vanilla Bean",
              "price": "6.75",
              "group": "Frappes",
              "sizes": "20 oz"
            },
            {
              "name": "Strawberry Banana",
              "price": "6.00",
              "group": "Smoothies",
              "sizes": "20 oz"
            },
            {
              "name": "Wildberry",
              "price": "6.00",
              "group": "Smoothies",
              "sizes": "20 oz"
            },
            {
              "name": "Mango",
              "price": "6.00",
              "group": "Smoothies",
              "sizes": "20 oz"
            }
          ]
        },
        {
          "id": "pastries",
          "name": "Pastries",
          "items": [
            {
              "name": "Cinnamon Roll",
              "price": "6.00"
            },
            {
              "name": "Chocolate Croissant",
              "price": "4.50"
            },
            {
              "name": "Apple Leaf",
              "price": "4.50"
            },
            {
              "name": "Danishes",
              "price": "4.50"
            },
            {
              "name": "Cookies",
              "price": "4.00"
            },
            {
              "name": "Scones",
              "price": "4.00"
            }
          ]
        },
        {
          "id": "kids",
          "name": "Kids",
          "items": [
            {
              "name": "Grilled Cheese",
              "price": "8.50"
            },
            {
              "name": "Pizza Sticks",
              "price": "8.50"
            },
            {
              "name": "Quesadilla",
              "price": "8.50"
            },
            {
              "name": "PB & J",
              "price": "8.50"
            }
          ]
        }
      ]
    },
    // Sun..Sat, [open, close] in 24h decimal hours, or null when closed
    hours: { days: [[9, 14], null, [7.5, 15], [7.5, 15], [7.5, 15], [7.5, 15], [9, 16]], note: '' },
    events: [], // demo events are generated below, relative to today, so the sample calendar never goes stale
    // Demo journal posts. Live posts come from the Bean's Substack through the Worker (/api/blog).
    posts: [
      {
        "id": "all-work-and-no-play",
        "title": "All Work and No Play",
        "subtitle": "A short essay on the long hours.",
        "category": "Essay",
        "date": "2026-10-16",
        "html": "<p>All work and no play makes cam a dull boy. All work and no play makes cam a dull boy. All work and no play makes cam a dull boy.</p><p>All work and no play makes cam a dull boy. All work and no play makes cam a dull boy. <em>All work and no play makes cam a dull boy.</em></p><h2>Part two</h2><p>All work and no play makes cam a dull boy. All work and no play makes cam a dull boy. All work and no play makes cam a dull boy. All work and no play makes cam a dull boy.</p><blockquote><p>All work and no play makes cam a dull boy.</p></blockquote><p>All work and no play makes cam a dull boy. All work and no play makes cam a dull boy.</p><p><strong>All work and no play makes cam a dull boy.</strong></p>",
        "author": "The Queen Bean",
        "url": "",
        "image": ""
      },
      {
        "id": "haiku-for-a-tuesday",
      "pull": "All work and no play / makes cam a dull boy, they said.",
        "title": "Haiku for a Tuesday",
        "subtitle": "Three poems written between the morning rush and the lunch line.",
        "category": "Poetry",
        "date": "2026-10-14",
        "html": "<p>All work and no play<br>makes cam a dull boy, they said.<br>All work and no play.</p><hr><p>Espresso, no play.<br>All work makes cam a dull boy.<br>Steam wand hums along.</p><hr><p>Dull boy, dull boy, cam.<br>All work and no play makes cam<br>a dull boy. Last call.</p>",
        "author": "The Queen Bean",
        "url": "",
        "image": ""
      },
      {
        "id": "open-mic-transcribed",
      "pull": "ALL WORK AND NO PLAY MAKES CAM A DULL BOY.",
        "title": "Open Mic Night, Transcribed",
        "subtitle": "Every word from the back porch, in order.",
        "category": "Recap",
        "date": "2026-10-09",
        "html": "<p><strong>Host:</strong> First up, give it up for our first poet.</p><p><strong>Poet one:</strong> All work and no play makes cam a dull boy.</p><p><em>Snaps.</em></p><p><strong>Poet two:</strong> All work and no play makes cam a dull boy?</p><p><em>Louder snaps.</em></p><p><strong>Poet three, whispering:</strong> all work and no play makes cam a dull boy</p><p><strong>Comic:</strong> So all work and no play walks into a coffee house&hellip; makes cam a dull boy.</p><p><em>Rimshot from the drummer of the next band.</em></p><p><strong>The whole porch, together:</strong> ALL WORK AND NO PLAY MAKES CAM A DULL BOY.</p><p><strong>Host:</strong> Same time next week.</p>",
        "author": "The Queen Bean",
        "url": "",
        "image": ""
      },
      {
        "id": "the-dull-boy-latte",
      "pull": "Two shots of all work. Hold the play.",
        "title": "The Dull Boy Latte",
        "subtitle": "A recipe from behind the bar. Not on the menu. Yet.",
        "category": "Recipe",
        "date": "2026-10-06",
        "html": "<h2>You will need</h2><ul><li>2 shots of all work</li><li>1 oz of no play, optional apparently</li><li>12 oz steamed cam</li><li>1 dull boy, for garnish</li></ul><h2>Method</h2><ol><li>Pull the all work. Pull it again.</li><li>Skip the play.</li><li>Pour the cam slowly over the top.</li><li>Garnish with a dull boy and serve.</li></ol><p>Tasting notes: all work and no play makes cam a dull boy. Pairs well with a second one.</p>",
        "author": "The Queen Bean",
        "url": "",
        "image": ""
      },
      {
        "id": "artist-spotlight-cam",
      "pull": "Influences? All work. Also no play.",
        "title": "Artist Spotlight: Cam",
        "subtitle": "Five questions for one of the house regulars.",
        "category": "Spotlight",
        "date": "2026-10-02",
        "html": "<h2>What do you make?</h2><p>All work and no play makes cam a dull boy.</p><h2>Who influences you?</h2><p>All work. Also no play.</p><h2>Where do you do your best work?</h2><p>The corner table by the window. All work and no play makes cam a dull boy.</p><h2>What would you tell a young artist?</h2><p>All work and no play makes cam a dull boy. So play.</p><h2>What&rsquo;s next?</h2><p>A dull boy.</p>",
        "author": "The Queen Bean",
        "url": "",
        "image": ""
      },
      {
        "id": "typewriter-drafts",
      "pull": "All work and no play makes cam… makes cam… a dull boy.",
        "title": "Typewriter Drafts",
        "subtitle": "Found in the back office, under a stack of receipts.",
        "category": "Notebook",
        "date": "2026-09-28",
        "html": "<pre>All work and no play makes cam a dull boy.\n        All work and no play makes cam a dull boy.\nAll work and no play makes cam a dull boy.\nALL WORK AND NO PLAY MAKES CAM A DULL BOY.\n   all work and no play makes cam a dull boy\nAll work and no play\n          makes cam\n                    a dull boy.\nAll work and no play makes cam a dull boy. All work and\nno play makes cam a dull boy. All work and no play makes\ncam a dull boy.</pre><p>We left the typewriter where we found it.</p>",
        "author": "The Queen Bean",
        "url": "",
        "image": ""
      }
    ],
    requests: [
      { id: 'r1', type: 'party', created: '2026-10-13T18:04:00Z', status: 'new', name: 'Jess Ramirez', email: 'jess@example.com', date: '2026-11-07', guests: '30', occasion: 'Birthday', notes: "Thirtieth birthday. We'd love the back porch and a mocha bar." },
      { id: 'r2', type: 'artist', created: '2026-10-12T21:30:00Z', status: 'new', name: 'Velvet Static', email: 'band@example.com', art: 'Music', link: '@velvetstatic' },
      { id: 'r3', type: 'party', created: '2026-10-10T16:12:00Z', status: 'replied', name: 'Modesto Writers Group', email: 'mwg@example.com', date: '2026-10-30', guests: '18', occasion: 'Work', notes: 'Monthly meetup, weekday evening.' }
    ]
  };

  // ---------- rolling demo content: always dated around today ----------
  (function () {
    var now = new Date(), t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    function day(n) { var d = new Date(t); d.setDate(t.getDate() + n); return d; }
    var ev = [];
    function add(d, o) { o.date = iso(d); o.id = 'd' + o.date.replace(/-/g, '') + o.cat.slice(0, 2); ev.push(o); }
    for (var n = -21; n <= 56; n++) {
      var d = day(n), dow = d.getDay(), dom = d.getDate(), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      if (dow === 2) add(d, { start: '19:30', cat: 'comedy', title: 'Comedy Open Mic', desc: 'Five-minute sets. Hosted by Branson Garza.', price: 'Free', mam: true });
      if (dow === 3 && dom > last - 7) add(d, { start: '19:30', end: '21:30', cat: 'poetry', title: 'SLaM on RyE', desc: "Modesto's monthly poetry slam.", price: 'Tickets', mam: true });
      if (dow === 5 && Math.floor((dom - 1) / 7) % 2 === 0) add(d, { start: '19:00', cat: 'music', title: 'Back Porch Show', desc: 'Live bands on the back porch. All ages.', price: 'Tickets' });
      if (dow === 6 && dom > 7 && dom <= 14) add(d, { start: '14:00', cat: 'family', title: 'Baby Rave', desc: 'An afternoon dance party for kids and their grown-ups.', price: 'Tickets' });
    }
    QB.defaults.events = ev;
    [3, 5, 10, 13, 17, 21].forEach(function (back, i) { if (QB.defaults.posts[i]) QB.defaults.posts[i].date = iso(day(-back)); });
    var ago = function (h) { return new Date(now.getTime() - h * 3600e3).toISOString(); };
    var r = QB.defaults.requests;
    r[0].created = ago(5); r[0].date = iso(day(20));
    r[1].created = ago(28);
    r[2].created = ago(74); r[2].date = iso(day(12));
  })();

  // ---------- demo store (this browser only) ----------
  var KEY = 'qb-demo-v3'; // bump when the defaults change, so old demo edits don't hide them
  QB.DEMO_KEY = KEY;
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  QB.demo = {
    load: function () {
      var d = null;
      try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
      return d || clone(QB.defaults);
    },
    save: function (d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } },
    reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} }
  };
  QB.isLive = function () { return !!QB.API; };
  QB.uid = function () { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); };

  // ---------- public reads ----------
  QB.publicData = function () {
    if (!QB.isLive()) {
      var d = QB.demo.load();
      return Promise.resolve({ menu: d.menu, hours: d.hours, events: d.events, mode: 'demo' });
    }
    return fetch(QB.API + '/api/public').then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      return { menu: j.menu || QB.defaults.menu, hours: j.hours || QB.defaults.hours, events: j.events || [], mode: 'live' };
    }).catch(function () {
      return { menu: QB.defaults.menu, hours: QB.defaults.hours, events: QB.defaults.events, mode: 'fallback' };
    });
  };

  // ---------- journal (Substack) ----------
  QB.blogData = function () {
    if (!QB.isLive()) return Promise.resolve({ posts: QB.defaults.posts, mode: 'demo', substack: QB.SUBSTACK });
    return fetch(QB.API + '/api/blog').then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) { return { posts: j.posts || [], mode: 'live', substack: j.substack || QB.SUBSTACK }; })
      .catch(function () { return { posts: [], mode: 'error', substack: QB.SUBSTACK }; });
  };

  // ---------- public writes (party, artist, signup forms) ----------
  QB.submit = function (req) {
    req.website = req.website || ''; // honeypot, must stay empty
    if (!QB.isLive()) {
      var d = QB.demo.load();
      var r = clone(req); delete r.website;
      r.id = QB.uid(); r.created = new Date().toISOString(); r.status = 'new';
      d.requests = [r].concat(d.requests || []);
      QB.demo.save(d);
      return Promise.resolve({ ok: true, mode: 'demo' });
    }
    return fetch(QB.API + '/api/requests', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(req)
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Could not send'); return j; }); });
  };

  // ---------- helpers ----------
  QB.fmtTime = function (hhmm) {
    if (!hhmm) return '';
    var p = hhmm.split(':'), h = +p[0], m = +p[1] || 0;
    return (((h + 11) % 12) + 1) + (m ? ':' + String(m).padStart(2, '0') : '') + (h >= 12 ? ' PM' : ' AM');
  };
  QB.fmtHour = function (h) {
    var hr = Math.floor(h), m = Math.round((h - hr) * 60);
    return (((hr + 11) % 12) + 1) + (m ? ':' + String(m).padStart(2, '0') : '') + (hr >= 12 ? ' PM' : ' AM');
  };
  QB.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
})();
