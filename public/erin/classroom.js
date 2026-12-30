// Erbium classroom. Pixel grids from assets/erbium/erbium/icons.
(() => {
  const root = document.getElementById('erbium-tut');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = '1';
  const icons = {
    fold_small_right: [["X....", "XX...", "XXX..", "XX...", "X...."], {}],
    fold_small_down: [[".....", "XXXXX", ".XXX.", "..X..", "....."], {}],
    plus_small: [["..X..", "..X..", "XXXXX", "..X..", "..X.."], {}],
    about: [
      [
        '...XXXXX...',
        '..X.....X..',
        '.X...X...X.',
        'X...X.X...X',
        'X.....X...X',
        'X....X....X',
        'X....X....X',
        'X.........X',
        '.X...X...X.',
        '..X.....X..',
        '...XXXXX...',
      ],
      {},
    ],
    advanced: [
      [
        '..XX........',
        'XXXXBBBBBBBB',
        '..XX........',
        '............',
        '........XX..',
        'XXXXXXXXXXBB',
        '........XX..',
        '............',
        '....XX......',
        'XXXXXXBBBBBB',
        '....XX......',
      ],
      {},
    ],
    close: [
      [
        'XX.....XX',
        '.XX...XX.',
        '..XX.XX..',
        '...XXX...',
        '...XXX...',
        '..XX.XX..',
        '.XX...XX.',
        'XX.....XX',
      ],
      {},
    ],
    confirm: [
      [
        '...........',
        '...........',
        '.........XX',
        '........XXX',
        '.......XXX.',
        'XX....XXX..',
        'XXX..XXX...',
        '.XXXXXX....',
        '..XXXX.....',
        '...XX......',
      ],
      {},
    ],
    connected: [
      [
        '................',
        '..........XXXX..',
        '.........XXXXXX.',
        '........XX...XX.',
        '.......XX....XX.',
        '............XX..',
        '......XXXX.XX...',
        '.....XX.X.XX....',
        '....XX.X.XX.....',
        '...XX.XXXX......',
        '..XX............',
        '.XX....XX.......',
        '.XX...XX........',
        '.XXXXXX.........',
        '..XXXX..........',
        '................',
      ],
      {},
    ],
    crystal: [
      [
        '...111111111111111115....',
        '..22111111111111111555...',
        '.2221111111111111115555..',
        '222211111111111111555555.',
        '222221111111111115555555.',
        '222223333333333335555555.',
        '222233333333333345555555.',
        '222333333333333445555555.',
        '222333333333333445555555.',
        '.23333333333334A45555555.',
        '.33333333333344A45555555.',
        '..........44444A45555555.',
        '..........44444A45555555.',
        '..........44444A45555555.',
        '..........444A4A45555555.',
        '..........44A44A45555555.',
        '..........44AAAA45555555.',
        '..........44A44445555555.',
        '..........444A4445555555.',
        '..........44444445555555.',
        '..........44444466655555.',
        '..........44446666666655.',
        '..........46666666666666.',
        '...........666666666666..',
        '............6666666666...',
        '.............66666666....',
      ],
      {
        0: '#9d386d',
        1: '#fff3fa',
        2: '#f3b1d4',
        3: '#ffcde5',
        4: '#ffebf6',
        5: '#dc75ad',
        6: '#ed98c4',
        A: '#d55f9c',
      },
    ],
    disconnected: [
      [
        '................',
        '..........mmmm..',
        '....m....mmmmmm.',
        '....mm..mm...mm.',
        '.....m.mm....mm.',
        '..mm...mm...mm..',
        '...........mm...',
        '..........mm....',
        '....mm..........',
        '...mm...........',
        '..mm...mm...mm..',
        '.mm....mm.m.....',
        '.mm...mm..mm....',
        '.mmmmmm....m....',
        '..mmmm..........',
        '................',
      ],
      {},
    ],
    erbium: [
      [
        '..tttttttttttt..',
        '.lttttttttttttr.',
        'llttccccccccctrr',
        'llcccccccccccrrr',
        'llccccccccfffrrr',
        '.lcccccffffffrrr',
        '..ooooofffffarrr',
        '......offfffarrr',
        '......offfafarrr',
        '......offaaafrrr',
        '......offfaffrrr',
        '......offffffrrr',
        '......offffffrrr',
        '.......bbbbbbbr.',
        '........bbbbbb..',
        '................',
      ],
      {
        t: '#fffff3fa',
        l: '#fff3b1d4',
        c: '#ffffcde5',
        f: '#ffffebf6',
        r: '#ffdc75ad',
        b: '#ffed98c4',
        a: '#ffd55f9c',
        o: '#ff9d386d',
      },
    ],
    fold_down: [
      [
        '.........',
        '.........',
        'XXXXXXXXX',
        '.XXXXXXX.',
        '..XXXXX..',
        '...XXX...',
        '....X....',
        '.........',
        '.........',
      ],
      {},
    ],
    fold_right: [
      [
        '..X......',
        '..XX.....',
        '..XXX....',
        '..XXXX...',
        '..XXXXX..',
        '..XXXX...',
        '..XXX....',
        '..XX.....',
        '..X......',
      ],
      {},
    ],
    keyboard: [
      [
        'XXXXXXXXXXXX',
        'X..........X',
        'X.X.X.X.X..X',
        'X..........X',
        'X.X.X.X.X..X',
        'X..XXXXXX..X',
        'X..........X',
        'XXXXXXXXXXXX',
      ],
      {},
    ],
    plus: [
      ['...XX...', '...XX...', '...XX...', 'XXXXXXXX', 'XXXXXXXX', '...XX...', '...XX...', '...XX...'],
      {},
    ],
    reset: [
      [
        'X..XXXXX...',
        'X.X.....X..',
        'XX.......X.',
        'X.........X',
        'XXXXX.....X',
        '..........X',
        '..........X',
        '..........X',
        '.........X.',
        '........X..',
        '....XXXX...',
      ],
      {},
    ],
    share: [
      [
        '................',
        '................',
        '........XXXXXX..',
        '........XXXXXX..',
        '...XXXX...XXXX..',
        '..XXXXX..XXXXX..',
        '..XX....XXX.XX..',
        '..XX...XXX..XX..',
        '..XX...XX.......',
        '..XX............',
        '..XX......XX....',
        '..XX......XX....',
        '..XXXXXXXXXX....',
        '...XXXXXXXX.....',
        '................',
        '................',
      ],
      {},
    ],
    'filter/all': [
      [
        'XX..XXXXXXXX',
        'XX..XXXXXXXX',
        '............',
        '............',
        'XX..XXXXXXXX',
        'XX..XXXXXXXX',
        '............',
        '............',
        'XX..XXXXXXXX',
        'XX..XXXXXXXX',
      ],
      {},
    ],
    'filter/conflicts': [
      [
        '..........XX',
        'XX.XXXXX..XX',
        'XX.XXXXX..XX',
        '..........XX',
        '..........XX',
        '..........XX',
        '............',
        'XX.XXXXX....',
        'XX.XXXXX..XX',
        '..........XX',
      ],
      {},
    ],
    'filter/unbound': [
      [
        '............',
        '.XXXXXXXXXX.',
        'X..........X',
        'X..........X',
        'X..........X',
        'X...XXXX...X',
        'X..........X',
        'X..........X',
        '.XXXXXXXXXX.',
        '............',
      ],
      {},
    ],
    'profile/add': [
      [
        '............',
        '.....XX.....',
        '.....XX.....',
        '.....XX.....',
        '.....XX.....',
        '.XXXXXXXXXX.',
        '.XXXXXXXXXX.',
        '.....XX.....',
        '.....XX.....',
        '.....XX.....',
        '.....XX.....',
        '............',
      ],
      {},
    ],
    'profile/default': [
      [
        '................',
        '..XXXXXXXXXX....',
        '..X.........X...',
        '..X.........X...',
        '..X.........X...',
        '..X..XXXXX..X...',
        '..X.........X...',
        '..X.........X...',
        '..X..XXXXX..X...',
        '..X.........X...',
        '..X.........X...',
        '..X..XXX....X...',
        '..X.........X...',
        '..X.........X...',
        '..X.........X...',
        '..XXXXXXXXXXX...',
      ],
      {},
    ],
    'profile/import': [
      [
        '.....XX.....',
        '.....XX.....',
        '.....XX.....',
        '.....XX.....',
        '...XXXXXX...',
        '....XXXX....',
        '.....XX.....',
        '............',
        '.X........X.',
        '.X........X.',
        '.XXXXXXXXXX.',
        '............',
      ],
      {},
    ],
    'profile/keyboard': [
      [
        '................',
        '................',
        '................',
        'XXXXXXXXXXXXXXXX',
        'X..............X',
        'X..............X',
        'X..XX..XX..XX..X',
        'X..XX..XX..XX..X',
        'X..............X',
        'X..............X',
        'X...XXXXXXXX...X',
        'X..............X',
        'X..............X',
        'XXXXXXXXXXXXXXXX',
        '................',
        '................',
      ],
      {},
    ],
    'profile/locate': [
      [
        '.....XX.....',
        '.....XX.....',
        '...XXXXXX...',
        '..X......X..',
        '..X......X..',
        'XXX..XX..XXX',
        'XXX..XX..XXX',
        '..X......X..',
        '..X......X..',
        '...XXXXXX...',
        '.....XX.....',
        '.....XX.....',
      ],
      {},
    ],
    'profile/refresh': [
      [
        '............',
        '...XXXXXX...',
        '.........X..',
        '.........X..',
        '..X......X..',
        '.XXX...XXXXX',
        'XXXXX...XXX.',
        '..X......X..',
        '..X.........',
        '..X.........',
        '...XXXXXX...',
        '............',
      ],
      {},
    ],
    'profile/shortcut': [['XXXXXXXXX', 'X.......X', 'X.X.X.X.X', 'X.......X', 'X..XXX..X', 'XXXXXXXXX'], {}],
    'profile/user': [
      [
        '................',
        '.....XXXXXX.....',
        '.....XXXXXX.....',
        '.....XXXXXX.....',
        '.....XXXXXX.....',
        '.....XXXXXX.....',
        '.....XXXXXX.....',
        '................',
        '................',
        '...XXXXXXXXXX...',
        '...XXXXXXXXXX...',
        '.XXXXXXXXXXXXXX.',
        '.XXXXXXXXXXXXXX.',
        '.XXXXXXXXXXXXXX.',
        '.XXXXXXXXXXXXXX.',
        '................',
      ],
      {},
    ],
    'settings/achievements': [
      [
        '.XXXXXXXXX.',
        'XX.XXXXX.XX',
        'X..XXXXX..X',
        'X..XXXXX..X',
        '.XX.XXX.XX.',
        '...XXXXX...',
        '....XXX....',
        '....XXX....',
        '...XXXXX...',
        '..XXXXXXX..',
        '...........',
      ],
      {},
    ],
    'settings/bindings': [
      [
        '...........',
        '...........',
        'XXXXXXXXXXX',
        'X.........X',
        'X.X.X.X.X.X',
        'X.........X',
        'X.X.XXX.X.X',
        'X.........X',
        'XXXXXXXXXXX',
        '...........',
        '...........',
      ],
      {},
    ],
    'settings/conflicts': [
      [
        '.....X.....',
        '....X.X....',
        '....X.X....',
        '...X.X.X...',
        '...X.X.X...',
        '..X..X..X..',
        '..X.....X..',
        '.X...X...X.',
        '.X.......X.',
        'XXXXXXXXXXX',
        '...........',
      ],
      {},
    ],
    'settings/general': [
      [
        '....XXX....',
        '.X..XXX..X.',
        '.XX.XXX.XX.',
        '..XXXXXXX..',
        'XXXX...XXXX',
        'XXXX...XXXX',
        'XXXX...XXXX',
        '..XXXXXXX..',
        '.XX.XXX.XX.',
        '.X..XXX..X.',
        '....XXX....',
      ],
      {},
    ],
    'settings/personalization': [
      [
        '........XX.',
        '.......XXXX',
        '......XX.XX',
        '.....XX.XX.',
        '....XX.XX..',
        '...XX.XX...',
        '..XX.XX....',
        '.XX.XX.....',
        '.XXXX......',
        '.XXX.......',
        'XXX........',
      ],
      {},
    ],
    'settings/profiles': [
      [
        '.XXXX........',
        'X....X.......',
        'X.....XXXXXX.',
        'X...........X',
        'XXXXXXXXXXXXX',
        'X...........X',
        'X..XXX.XXX..X',
        'X..X.X.X.X..X',
        'X..XXX.XXX..X',
        'X...........X',
        '.XXXXXXXXXXX.',
      ],
      {},
    ],
    'settings/themes': [
      [
        '..XXXXXXX..',
        '.XX.....XX.',
        'XX.XX.XX.XX',
        'X..XX.XX..X',
        'X.........X',
        'X.XX...XX.X',
        'X.XX...XX.X',
        'XX.....XXX.',
        '.XX...XX...',
        '..XXXXX....',
        '...........',
      ],
      {},
    ],
    'sort/minecraft_first': [
      [
        '............',
        'XXX.........',
        '............',
        '.........XXX',
        '.........XXX',
        'XXXXX....XXX',
        '.........XXX',
        '.........XXX',
        '............',
        'XXXXXXX.....',
      ],
      {},
    ],
    'sort/mod_first': [
      [
        '............',
        'XXXXXXX.....',
        '............',
        '.........XXX',
        '.........XXX',
        'XXXXX....XXX',
        '.........XXX',
        '.........XXX',
        '............',
        'XXX.........',
      ],
      {},
    ],
    'sort/text_asc': [
      [
        '............',
        'XXXXXXX...X.',
        '..........X.',
        '..........X.',
        '..........X.',
        'XXXXX.....X.',
        '..........X.',
        '..........X.',
        '.........XXX',
        'XXX.........',
      ],
      {},
    ],
    'sort/text_desc': [
      [
        '............',
        'XXX......XXX',
        '..........X.',
        '..........X.',
        '..........X.',
        'XXXXX.....X.',
        '..........X.',
        '..........X.',
        '..........X.',
        'XXXXXXX.....',
      ],
      {},
    ],
    minecraft: [
      [
        'aabbccaaccbbccbb',
        'aabbccaaccbbccbb',
        'bbdebbffbbcceecc',
        'bbdebbffbbcceecc',
        'eegheeeecceeiibb',
        'djkhejeelcmmnobb',
        'ppoippqqeeiipree',
        'ppiippqqeeiippee',
        'iieeeeppiiqqedee',
        'iieeeeppiiqqeeee',
        'sstieeeeuhiivpii',
        'qqiieeeehhiipvii',
        'iivpeeqqppqqiipp',
        'iivpeeqqppqqiipp',
        'eeiihhiiiippejqq',
        'eeiihhiiiippejqq',
      ],
      {
        a: '#91da6e',
        b: '#5bae3c',
        c: '#76c953',
        d: '#714b34',
        e: '#714c32',
        f: '#44912b',
        g: '#a39b98',
        h: '#a39c96',
        i: '#8c6043',
        j: '#704c32',
        k: '#a59a94',
        l: '#76c955',
        m: '#734b32',
        n: '#8c6141',
        o: '#8a6145',
        p: '#a27150',
        q: '#b6855d',
        r: '#a2724e',
        s: '#b6845f',
        t: '#8d5f45',
        u: '#a49b96',
        v: '#a37150',
      },
    ],
    fabric: [
      [
        '................',
        '.........o......',
        '........olo.....',
        '........owlo....',
        '.......olohlo...',
        '......owllohlo..',
        '.....ollwllohoo.',
        '....ollllwwhodo.',
        '...ollwlllhhoo..',
        '..omlllwwlho....',
        '..osmlllhho.....',
        '...osmllho......',
        '....osmho.......',
        '.....osoo.......',
        '......oo........',
        '................',
      ],
      { o: '#38342a', d: '#807a6d', s: '#9a927e', m: '#aea694', h: '#bcb29c', w: '#c6bca5', l: '#dbd0b4' },
    ],
  };
  const lessons = [
    [
      '查冲突',
      [
        [
          'filter',
          '筛选冲突',
          '按 R 打开地图，背包也跟着开了？点关闭按钮左边的筛选图标，只看有冲突提示的按键。',
        ],
        [
          'filter',
          '查看未绑定',
          '两个操作都占了 R，红色提示的是完全冲突。再点一次筛选图标，看看哪些操作还没分配键位。',
        ],
        ['filter', '显示全部', '「标记地点」还没有快捷键。第三次点关闭按钮左边的筛选图标，回到全部按键。'],
      ],
    ],
    [
      '改键',
      [
        ['kb', '打开可视化键位', '把背包留在 R 上。打开可视化键位，先给地图找个空位。'],
        ['R', '筛选 R', '点红色的 R，看看谁占用了它。在游戏里，Alt＋左键还能直接跳转。'],
        ['bind', '修改地图键位', '两行都绑定了 R。点「打开地图」这一行的 R，开始录入新键位。'],
        ['G', '输入 G', '试着在实体键盘上按 G，或点示意键盘上的 G。这个练习档案里的 G 还空着。'],
        ['kb', '收起键盘', 'R 下只剩背包了，G 也变成了已用键。收起键盘，核对两个操作的新键位。'],
      ],
    ],
    [
      '触发方式',
      [
        ['mode', '切到双击', '想防止误开地图？左键点地图右侧的滑杆图标，切换到双击。右键可以往回切。'],
        ['mode', '切到长按', '双击要在设定间隔内按下第二次才触发。再点一次，试试长按。'],
        [
          'mode',
          '打开按键选项',
          '长按要一直按到阈值。用 Shift＋左键点同一个按钮，查看按键选项。触屏可用下方按钮。',
        ],
        ['back', '关闭按键选项', '这里可以调整长按触发阈值。先关掉按键选项，回到绑定列表。'],
        ['sub:0', '添加子按键', '想用另一个快捷键也打开地图？点「打开地图」左边的加号。'],
      ],
    ],
    [
      '轮盘',
      [
        ['mode', '打开按键选项', '换个练习档案。地图和背包都想用 R？按住 Shift 再左键点地图的触发按钮。'],
        ['wheel', '全部加入轮盘', '把共用 R 且支持轮盘的主按键一起加入。子按键不会被这项操作批量加入。'],
        [
          'default',
          '设为短按默认',
          '将地图设为短按默认项。以后轻按 R 直接开地图，按住到长按阈值再从轮盘里选。',
        ],
      ],
    ],
    [
      '档案与主题',
      [
        ['settings', '打开设置', '点左上角的 Erbium 图标或标题。旁边的 ⓘ 打开的是关于页。'],
        ['档案', '查看档案', '点「档案」。整合包的 Default 和你自己的档案可以保留不同的键位。'],
        [
          'profile',
          '查看档案轮盘',
          '打开档案轮盘设置。它用来切换整套档案，和前面选择单个操作的轮盘用途不同。',
        ],
        [
          'back',
          '返回档案',
          '在各档案中开启「纳入档案轮盘」，拖动卡片可调整顺序。短按目标选「无」时会立即打开轮盘。',
        ],
        ['主题', '查看主题', '回到设置后点「主题」。这里能看到已拥有的主题，实际列表取决于你的解锁进度。'],
      ],
    ],
    [
      '原生接管',
      [
        [
          'native',
          '打开确认窗口',
          '某个模组改键后没反应？在支持切换的分类图标上点右键，或按 Shift＋左键。这里只影响当前档案。',
        ],
        [
          'disable',
          '关闭支持',
          '确认要让 Fabric 接管「探索助手」后，点「关闭支持」。取消会保持原来的管理方式。',
        ],
        [
          'native',
          '恢复 Erbium 管理',
          '原生接管后仍可改绑和重置。子按键、组合键、轮盘和高级触发暂停，无法转换的组合键会回退到原版绑定。再右键一次恢复。',
        ],
      ],
    ],
  ];
  const $ = (s) => root.querySelector(s),
    host = $('.et-game'),
    shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML =
    '<link rel="stylesheet" href="/erin/game.css"><main tabindex="-1"></main><output hidden></output>';
  const ui = shadow.querySelector('main'),
    tip = shadow.querySelector('output'),
    find = (s) => ui.querySelector(s);
  const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  const glyphs = {};
  function icon(name) {
    if (glyphs[name]) return glyphs[name];
    const [rows, palette] = icons[name],
      w = rows[0].length,
      h = rows.length;
    let svg =
      '<svg aria-hidden="true" width="' +
      w +
      '" height="' +
      h +
      '" viewBox="0 0 ' +
      w +
      ' ' +
      h +
      '" shape-rendering="crispEdges">';
    rows.forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (c !== '.')
          svg +=
            '<path fill="' +
            (palette[c] || (c === 'B' ? 'var(--border)' : 'currentColor')) +
            '" d="M' +
            x +
            ' ' +
            y +
            'h1v1h-1z"/>';
      }),
    );
    return (glyphs[name] = svg + '</svg>');
  }
  function btn(id, html, title = '', cls = '', disabled = false) {
    return (
      '<button data-id="' +
      esc(id) +
      '" class="' +
      cls +
      '" ' +
      (title ? 'aria-label="' + esc(title) + '" data-tip="' + esc(title) + '"' : '') +
      (disabled ? ' disabled' : '') +
      '>' +
      html +
      '</button>'
    );
  }
  const glyph = (id, name, title, cls = '', disabled) => btn(id, icon(name), title, 'glyph ' + cls, disabled);
  const modes = ['单击', '双击', '长按', '释放', '变化', '轮盘'];
  const filters = ['显示全部按键', '仅显示有冲突提示的按键', '仅显示未绑定按键'];
  const sorts = ['模组优先', '原版优先', '文字升序', '文字降序'];
  const settings = ['常规', '档案', '绑定', '个性化', '冲突', '主题', '成就'];
  const themes = ['铒', '三氧化二铒', '纤'];
  const sample = [
    ['探索助手', ['打开地图', 'R'], ['打开背包', 'R'], ['标记地点', '']],
    [
      '移动',
      ['前进', 'W'],
      ['向左移动', 'A'],
      ['后退', 'S'],
      ['向右移动', 'D'],
      ['跳跃', '空格'],
      ['潜行', '左Shift'],
      ['疾跑', '左Ctrl'],
    ],
    ['游戏内容', ['攻击/摧毁', '鼠标左键'], ['使用物品/放置方块', '鼠标右键'], ['选取方块', '鼠标中键']],
    [
      '物品栏',
      ['打开/关闭物品栏', 'E'],
      ['丢弃所选物品', 'Q'],
      ['与副手交换物品', 'F'],
      ...Array.from({ length: 9 }, (_, j) => ['快捷栏 ' + (j + 1), String(j + 1)]),
    ],
    ['多人游戏', ['打开聊天栏', 'T'], ['玩家列表', 'Tab']],
    ['杂项', ['切换视角', 'F5'], ['截图', 'F2'], ['切换全屏', 'F11']],
    ['Erbium', ['打开按键绑定界面', ''], ['档案轮盘', '']],
    ['自定义按键'],
  ];
  function row(name, key, cat) {
    return { name, key, cat, original: key, mode: 0, sub: [], def: false };
  }
  function fresh() {
    return {
      rows: sample.flatMap(([label, ...items], cat) => items.map(([name, key]) => row(name, key, cat))),
      native: false,
      theme: 0,
      opts: {
        '开启 Tooltip': true,
        显示按键触发提示: true,
        记住分类折叠状态: true,
        悬浮提示显示按键绑定: true,
        粗滚动条: false,
        自动隐藏滚动条: true,
        双击间隔: 250,
        长按触发阈值: 400,
        组合键间隔: 150,
        侧边栏图标: 1,
        按键冲突提醒: true,
        分类冲突提醒: true,
        组合键择长: true,
        组合键严格顺序: false,
        主题装饰特效: true,
      },
    };
  }
  let s,
    lesson = -1,
    step = 0,
    history = [],
    captured = [],
    drag;
  const profile = () => s.profiles[s.current],
    rows = () => profile().rows,
    native = (r) => r.cat === 0 && profile().native;
  const mode = (r) => (native(r) ? 0 : r.mode);
  const allRows = () => rows().flatMap((r) => (native(r) ? [r] : [r, ...r.sub]));
  const peers = (r) => allRows().filter((q) => q !== r && r.key && q.key === r.key);
  function conflict(r) {
    const others = peers(r);
    if (others.some((q) => mode(q) === mode(r) && mode(r) !== 5)) return 'bad';
    return others.some((q) => mode(q) !== mode(r)) ? 'warn' : '';
  }
  function initial() {
    return {
      profiles: [fresh(), fresh(), fresh()],
      names: ['Default', '生存', '建筑'],
      current: 1,
      include: [false, true, true],
      short: -1,
      page: 'list',
      tab: 0,
      cat: 0,
      sort: 0,
      filter: 0,
      query: '',
      fold: [],
      kb: false,
      board: 0,
      single: false,
      modal: '',
      record: '',
      target: 0,
      drop: false,
    };
  }
  function keyButton(r, id) {
    const rec = s.record === id,
      level = conflict(r);
    const hint = level
      ? (level === 'bad' ? '完全冲突' : '时序冲突') +
        '：' +
        peers(r)
          .map((q) => q.name)
          .join('、')
      : '点击录入快捷键 · Esc 解除绑定';
    return btn(
      id,
      esc(rec ? captured.join(' + ') || '按下组合键…' : r.key || '未绑定'),
      hint,
      'key ' + (rec ? 'on' : profile().opts['按键冲突提醒'] ? level : ''),
    );
  }
  function subRows(r, i) {
    if (native(r) || !r.expanded || !r.sub.length) return '';
    return r.sub.map((q, j) => {
      const id = ':' + i + ':' + j;
      return '<div class="row child"><span>└</span>' + keyButton(q, 'subkey' + id) +
        glyph('submode' + id, 'advanced', '当前模式：' + modes[q.mode] + '\n左键下一项 · 右键上一项',
          q.mode ? 'accent' : '', !q.key) +
        glyph('remove' + id, 'close', '删除子按键', 'tiny') + '</div>';
    }).join('') + (r.key ? '<div class="row child"><span></span>' +
      btn('sub:' + i, '+ 添加子按键', '', 'key') + '</div>' : '');
  }
  function binding(r, i) {
    const toggle = native(r) || (!r.key && !r.sub.length) || r.cat === 6
      ? '<i class="branch"></i>'
      : r.sub.length
        ? glyph('expand:' + i, r.expanded ? 'fold_small_down' : 'fold_small_right',
            r.expanded ? '收起子按键' : '展开子按键', 'branch')
        : glyph('sub:' + i, 'plus_small', '添加子按键', 'branch');
    const level = conflict(r),
      changed = r.mode || r.sub.length || r.key !== r.original;
    const hint =
      '当前模式：' +
      modes[r.mode] +
      (r.def ? '（默认）' : '') +
      '\n左键下一项 · 右键上一项 · Shift+左键打开配置';
    return (
      '<div class="row" data-row="' +
      i +
      '">' + toggle + '<span>' +
      esc(r.name) +
      '</span>' +
      keyButton(r, 'bind:' + i) +
      (native(r)
        ? glyph('offline', 'disconnected', '原生管理中', '', true)
        : glyph(
            'mode:' + i,
            'advanced',
            r.key ? hint : '未绑定按键，无法进入配置',
            (profile().opts['按键冲突提醒'] && level) || (r.mode || r.sub.length ? 'accent' : ''),
            !r.key,
          )) +
      (changed
        ? glyph(
            'reset:' + i,
            'reset',
            r.sub.length ? '左键恢复默认绑定 · Shift+左键额外清除子按键' : '恢复默认绑定',
            'tiny',
          )
        : '<i></i>') +
      '</div>' + subRows(r, i)
    );
  }
  function matches(r) {
    const q = s.query.toLowerCase().trim();
    const hit = q.startsWith('#{')
      ? r.key.toLowerCase().split(' + ').includes(q.slice(2, -1))
      : (sample[r.cat][0] + r.name + ' ' + r.key).toLowerCase().includes(q);
    return hit && (!s.filter || (s.filter === 1 ? conflict(r) : !r.key));
  }
  function list(custom = false) {
    let cats = custom ? [7] : [0, 1, 2, 3, 4, 5, 6];
    if (s.sort === 1) cats = [...cats.filter((x) => x > 0 && x < 6), ...cats.filter((x) => !x || x >= 6)];
    const cmp = (a, b) => (s.sort === 2 ? 1 : -1) * a.localeCompare(b, 'zh-CN');
    if (s.sort > 1) cats.sort((a, b) => cmp(sample[a][0], sample[b][0]));
    return (
      cats
        .map((c) => {
          const items = rows().filter(
            (r) => r.cat === c && (matches(r) || (!native(r) && r.sub.some(matches))),
          );
          if (s.sort > 1) items.sort((a, b) => cmp(a.name, b.name));
          if (!items.length && !custom) return '';
          const closed = s.fold.includes(c);
          return (
            '<section data-cat="' +
            c +
            '"><div class="heading">' +
            btn(
              'fold:' + c,
              icon(closed ? 'fold_right' : 'fold_down') +
                esc(sample[c][0]) +
                (closed ? ' (' + items.length + ')' : '') +
                '<hr>',
              '',
              'section',
            ) +
            (c === 0
              ? btn(
                  'source',
                  'Fabric' + (profile().native ? '（原生）' : '') + icon('fabric'),
                  'Shift+左键或右键点击图标',
                  'source',
                )
              : c === 6
                ? glyph('sourceSettings', 'erbium', '打开设置', 'source')
                : c === 7
                  ? ''
                  : '<small>Minecraft ' + icon('minecraft') + '</small>') +
            '</div>' +
            (closed ? '' : items.map((r) => binding(r, rows().indexOf(r))).join('')) +
            '</section>'
          );
        })
        .join('') + (custom ? btn('create', '＋ 新建自定义按键') : '')
    );
  }
  // Keep classroom annotations separate from the game's controls.
  function simulationNote(note) {
    return (
      '<details class="simulation"><summary>简化模拟</summary><div>' +
      esc(note) +
      '</div></details>'
    );
  }

  function pageNote() {
    if (s.page === 'settings') {
      return [
        '这里只保留部分常规设置。计时数值可调整，课堂不会执行游戏动作。',
        '档案只在本次练习中保留，未模拟文件导入、同步和第三方配置。',
        '仅展示部分 Erbium 快捷键，录入后不会触发游戏操作。',
        '只演示部分显示选项，游戏内提示和记忆设置以客户端为准。',
        '这里只能开关提醒。游戏里还可调整冲突等级和提示格式。',
        '仅预览三套示例配色，不代表实际解锁状态或完整主题效果。',
        '这里只展示成就页入口，不读取或记录游戏进度。',
      ][s.tab];
    }
    if (s.page === 'custom') return '可新建示例按键并改绑，未连接游戏内操作。';
    if (s.page === 'about') return '仅展示基本信息，完整版本和链接请查看游戏内关于页。';
    return '按键来自示例档案。冲突提示只比较示例键位和触发方式，未检测实际模组及其作用域。';
  }

  function popupNote() {
    switch (s.modal) {
      case 'native':
        return '只演示接管确认和控件变化，不会调用 Fabric 或修改模组设置。';
      case 'profile':
        return '只演示档案选择和短按目标，未模拟游戏内按住呼出轮盘。';
      case 'options':
        return rows()[s.target].mode === 5
          ? '可调整顺序、名称和短按默认项。扇区、图标与长按触发效果以游戏为准。'
          : '只演示触发方式和冲突列表，不执行游戏动作或第三方模组逻辑。';
      default:
        return '此操作只影响当前练习的示例数据。';
    }
  }

  function sidebar() {
    const cats = [0, 1, 2, 3, 4, 5, 6];
    if (s.sort === 1) cats.splice(0, 6, 1, 2, 3, 4, 5, 0);
    if (s.sort > 1)
      cats.sort((a, b) => (s.sort === 2 ? 1 : -1) * sample[a][0].localeCompare(sample[b][0], 'zh-CN'));
    return (
      '<aside><nav>' +
      cats
        .map((c) => {
          const severity = rows()
            .filter((r) => r.cat === c)
            .map(conflict);
          const level = profile().opts['分类冲突提醒']
            ? severity.includes('bad')
              ? 'bad'
              : severity.includes('warn')
                ? 'warn'
                : ''
            : '';
          return (
            '<div class="nav ' +
            (s.page === 'list' && s.cat === c ? 'on' : '') +
            '">' +
            btn('nav:' + c, sample[c][0], '', level) +
            (c === 0 && profile().opts['侧边栏图标']
              ? glyph(
                  'native',
                  profile().native ? 'disconnected' : 'connected',
                  (profile().native ? '原生接管中 · 恢复 Erbium' : '切换原生管理') + '\n右键或 Shift+左键',
                  profile().opts['侧边栏图标'] === 3 ? '' : 'auto',
                )
              : '') +
            '</div>'
          );
        })
        .join('') +
      '</nav>' +
      simulationNote(pageNote()) +
      btn('custom', '自定义按键', '', s.page === 'custom' ? 'on' : '') +
      '</aside>'
    );
  }
  const boards = [
    [
      'Esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12',
      '~ 1 2 3 4 5 6 7 8 9 0 - = ←',
      'Tab Q W E R T Y U I O P [ ] \\',
      'Caps A S D F G H J K L ; ｀ Enter',
      '左Shift Z X C V B N M , . / 右Shift',
      '左Ctrl Win 左Alt 空格 右Alt 菜单 右Ctrl',
    ],
    [
      'PrtSc ScrLk Pause Num / * -',
      'Ins Home PgUp KP7 KP8 KP9 +',
      'Del End PgDn KP4 KP5 KP6',
      '↑ KP1 KP2 KP3',
      '← ↓ → KP0 KP. KPEnter',
    ],
    ['鼠标左键 鼠标中键 鼠标右键', '鼠标4 滚轮上 滚轮下 鼠标5', '鼠标6 鼠标7 鼠标8'],
    ['F13 F14 F15 F16 F17 F18', 'F19 F20 F21 F22 F23 F24 KP='],
  ];
  function keyboard() {
    return (
      '<div class="board"><div class="bar">' +
      ['左', '右', '鼠标', '拓展']
        .map((t, i) => btn('board:' + i, t, '', s.board === i ? 'on' : ''))
        .join('') +
      simulationNote('键盘和鼠标布局已简化，浏览器可能会拦截部分系统快捷键。') +
      btn('single', '单键', '过滤组合键', s.single ? 'on' : '') +
      '</div><div class="keys b' +
      s.board +
      '">' +
      boards[s.board]
        .map(
          (line) =>
            '<div>' +
            line
              .split(' ')
              .map((k) => {
                const used = allRows().filter((r) =>
                  s.single ? r.key === k : r.key.split(' + ').includes(k),
                );
                const level = used.map(conflict);
                return btn(
                  'v:' + k,
                  esc(k),
                  k +
                    ' · ' +
                    (used.map((r) => r.name).join('、') || '未绑定') +
                    '\n左键筛选按键 · Alt + 左键跳转',
                  (level.includes('bad')
                    ? 'bad'
                    : level.includes('warn')
                      ? 'warn'
                      : used.length
                        ? 'on'
                        : 'idle') + (k === '空格' ? ' space' : ''),
                );
              })
              .join('') +
            '</div>',
        )
        .join('') +
      '</div></div>'
    );
  }
  const fields = [
    ['组合键间隔', '双击间隔', '长按触发阈值', '组合键择长', '组合键严格顺序'],
    [],
    [],
    [
      '侧边栏图标',
      '开启 Tooltip',
      '显示按键触发提示',
      '记住分类折叠状态',
      '主题装饰特效',
      '悬浮提示显示按键绑定',
      '粗滚动条',
      '自动隐藏滚动条',
    ],
    ['分类冲突提醒', '按键冲突提醒'],
  ];
  function option(k, r) {
    const v = r?.timing?.[k] ?? profile().opts[k];
    return (
      '<div class="row"><span>' +
      k +
      '</span>' +
      (typeof v === 'number' && k !== '侧边栏图标'
        ? '<input type="range" min="50" max="1000" step="10" data-option="' +
          k +
          '" value="' +
          v +
          '"><b>' +
          v +
          ' ms</b>'
        : btn(
            'opt:' + k,
            k === '侧边栏图标' ? ['不显示', '不常驻', '跳转常驻', '全部常驻'][v] : v ? '开' : '关',
            '',
            'key',
          )) +
      '</div>'
    );
  }
  function config() {
    const bar =
      '<div class="tabs">' +
      settings
        .map((v, j) =>
          glyph(
            'tab:' + j,
            'settings/' +
              ['general', 'profiles', 'bindings', 'personalization', 'conflicts', 'themes', 'achievements'][
                j
              ],
            v,
            s.tab === j ? 'on' : '',
          ),
        )
        .join('') +
      '</div>';
    if (s.tab === 1)
      return (
        bar +
        '<div class="bar">档案 · ' +
        esc(s.names[s.current]) +
        glyph('newprofile', 'profile/add', '新建档案') +
        btn('profile', '档案轮盘') +
        '</div>' +
        s.names
          .map(
            (n, i) =>
              '<div class="row card ' +
              (s.current === i ? 'on' : '') +
              '" draggable="true" data-index="' +
              i +
              '">' +
              icon(i ? 'profile/user' : 'profile/default') +
              btn('switch:' + i, esc(n), '切换档案') +
              btn('include:' + i, '纳入档案轮盘 · ' + (s.include[i] ? '开' : '关')) +
              '</div>',
          )
          .join('')
      );
    if (s.tab === 2)
      return (
        bar +
        rows()
          .map((r, j) => (r.cat === 6 ? binding(r, j) : ''))
          .join('')
      );
    if (s.tab === 0)
      return (
        bar +
        fields[0].map(option).join('') +
        ['恢复按键设置', '恢复默认设置'].map((k) => btn('restore:' + k, k, '', 'restore')).join('')
      );
    if (s.tab === 5)
      return (
        bar +
        '<div class="bar">已拥有主题：3</div>' +
        themes
          .map((v, i) => btn('theme:' + i, v + (profile().theme === i ? '  ✓' : ''), '', 'theme t' + i))
          .join('')
      );
    if (s.tab === 6) return bar + '<p>成就 · 练习档案</p><p>游戏内的成就进度不会同步到课堂。</p>';
    return bar + '<p>' + settings[s.tab] + '</p>' + fields[s.tab].map(option).join('');
  }
  function popup() {
    rows().forEach((q, i) => (q.order ??= i));
    const r = rows()[s.target],
      group = [r, ...peers(r).filter((q) => rows().includes(q) && !native(q))];
    let title = '',
      body = '';
    if (s.modal === 'native') {
      title = '关闭 探索助手 的 Erbium 支持';
      body =
        '<p>当前档案中，此分类将由 Fabric 原生接管。你仍可改绑和重置按键。子按键、组合键、轮盘和高级触发将暂停生效。无法转换的组合键会回退到原版绑定。再次用 Shift+左键或右键点击分类图标可恢复 Erbium 支持。</p><div class="bar">' +
        btn('disable', '关闭支持') +
        btn('back', '取消') +
        '</div>';
    } else if (s.modal === 'restore') {
      title = '确认恢复';
      body =
        '<p>' + s.restore + '？</p><div class="bar">' + btn('yes', '确定') + btn('back', '取消') + '</div>';
    } else if (s.modal === 'profile') {
      title = '档案轮盘';
      body =
        '<p>短按目标档案</p>' +
        btn('short', s.short < 0 ? '无（立即打开轮盘）' : esc(s.names[s.short])) +
        '<p>拖动档案页的卡片可以调整顺序</p>' +
        s.names.map((n, i) => (s.include[i] ? btn('switch:' + i, esc(n)) : '')).join('');
    } else if (s.modal === 'create' || s.modal === 'newprofile') {
      title = s.modal === 'create' ? '新建自定义按键' : '为档案命名';
      body = '<input maxlength="30" placeholder="名称">' + btn('confirm', '确定');
    } else {
      title = '按键选项 · ' + esc(r.name);
      const wheel = group.filter((q) => q.mode === 5).sort((a, b) => a.order - b.order);
      const pending = group.filter((q) => q.mode !== 5);
      const left =
        '<div class="bar">' +
        keyButton(r, 'bind:' + s.target) +
        glyph('reset:' + s.target, 'reset', '恢复默认绑定') +
        '</div>' +
        (pending.length && group.length > 1 ? btn('wheel', '全部加入轮盘（' + pending.length + '）') : '') +
        '<p>' +
        (conflict(r) ? '冲突列表（' + peers(r).length + '）' : '无按键冲突') +
        '</p>' +
        (conflict(r)
          ? group
              .slice(1)
              .map(
                (q) =>
                  '<div class="bar">' +
                  btn('pick:' + rows().indexOf(q), esc(q.name) + '  ' + esc(q.key)) +
                  (q.mode === 5 ? '' : glyph('join:' + rows().indexOf(q), 'plus', '加入轮盘')) +
                  '</div>',
              )
              .join('')
          : '');
      const trigger =
        '<div class="bar">触发方式' +
        btn('dropdown', modes[r.mode] + ' ▾') +
        '</div>' +
        (s.drop
          ? '<div class="drop">' +
            modes.map((v, k) => btn('choose:' + k, v, '', k === r.mode ? 'on' : '')).join('') +
            '</div>'
          : '');
      const dial =
        '<div class="wheel" style="--sector:' +
        360 / wheel.length +
        'deg">' +
        wheel
          .map((q, j) => {
            const angle = (2 * Math.PI * j) / wheel.length;
            return (
              '<div draggable="true" data-slot="' +
              rows().indexOf(q) +
              '" style="left:' +
              (50 + 35 * Math.sin(angle)) +
              '%;top:' +
              (50 - 35 * Math.cos(angle)) +
              '%">' +
              btn(
                'pick:' + rows().indexOf(q),
                esc(q.alias || q.name) + (q.def ? ' ★' : ''),
                '拖动交换位置',
                q === r ? 'on' : '',
              ) +
              '</div>'
            );
          })
          .join('') +
        '</div>';
      const editor =
        '<div class="bar">' +
        btn('move:-1', '‹', '逆时针前移一位') +
        '<input maxlength="18" data-alias placeholder="显示名称" value="' +
        esc(r.alias || '') +
        '">' +
        btn('move:1', '›', '顺时针后移一位') +
        '</div>' +
        btn('default', r.def ? '★ 短按默认：开' : '☆ 短按默认：关');
      body =
        '<div class="cols"><div>' +
        left +
        '</div><div>' +
        trigger +
        (r.mode === 5 ? dial + editor : '') +
        ([1, 2, 5].includes(r.mode) ? option(r.mode === 1 ? '双击间隔' : '长按触发阈值', r) : '') +
        btn('resetAdv', '重置高级快捷键设置') +
        '</div></div>';
    }
    return (
      '<div class="shade"><article><div class="bar">' +
      title +
      simulationNote(popupNote()) +
      glyph('back', 'close', '关闭') +
      '</div>' +
      body +
      '</article></div>'
    );
  }
  function render(reset = false, focus = false) {
    const scroll = reset ? 0 : find('.pane')?.scrollTop || 0;
    tip.hidden = true;
    ui.className =
      't' +
      profile().theme +
      (profile().opts['粗滚动条'] ? ' thick' : '') +
      (profile().opts['自动隐藏滚动条'] ? ' autoHide' : '');
    if (s.page === 'closed') {
      ui.innerHTML = '<center>' + btn('open', '按键绑定…') + '</center>';
      guide();
      return;
    }
    ui.innerHTML =
      '<header>' +
      btn(
        'settings',
        icon('crystal') + '<strong>Erbium<small>1.5.2-rc.2</small></strong>',
        '打开设置',
        'brand',
      ) +
      glyph('about', 'about', '关于') +
      '<input class="search" aria-label="搜索按键或分类" placeholder="搜索按键或分类" value="' +
      esc(s.query) +
      '">' +
      glyph('kb', 'keyboard', '可视化键位', s.kb ? 'on' : '') +
      glyph(
        'sort',
        'sort/' + ['mod_first', 'minecraft_first', 'text_asc', 'text_desc'][s.sort],
        '排序：' + sorts[s.sort],
      ) +
      glyph('filter', 'filter/' + ['all', 'conflicts', 'unbound'][s.filter], filters[s.filter]) +
      glyph('close', 'close', '关闭') +
      '</header>' +
      sidebar() +
      '<div class="body">' +
      (s.kb ? keyboard() : '') +
      '<div class="pane">' +
      (s.page === 'settings'
        ? config()
        : s.page === 'about'
          ? '<h2>Erbium</h2><p>ZCT Studio</p><p>按键绑定 · 练习环境</p>'
          : list(s.page === 'custom') || '<p>没有匹配的按键</p>') +
      '</div></div>' +
      (s.modal ? popup() : '');
    find('.pane').scrollTop = scroll;
    if (focus) ui.focus({ preventScroll: true });
    if (s.modal === 'options') find('article').classList.add('options');
    if (s.modal) for (const el of ui.children) el.inert = !el.matches('.shade');
    guide();
  }
  function assignMode(r, m) {
    r.mode = m;
    if (m !== 5) r.def = false;
  }
  function targetRow() {
    const [kind, i, j] = s.record.split(':');
    return kind === 'bind' ? rows()[i] : rows()[i].sub[j];
  }
  function commit(keys) {
    const r = targetRow();
    r.key = keys.includes('Esc') ? '' : keys.join(' + ');
    if (!r.key) {
      assignMode(r, 0);
      if (s.modal === 'options' && rows().includes(r)) s.modal = '';
    }
    s.record = '';
    captured = [];
  }
  function exchange(a, b) {
    const order = a.order;
    a.order = b.order;
    b.order = order;
  }
  function action(id, e = {}) {
    if (id === 'source') return action(e.button === 2 || e.shiftKey ? 'native' : 'fold:0', e);
    if (id === 'sourceSettings') return action(e.button === 2 || e.shiftKey ? 'settings' : 'fold:6', {});
    const [kind, value, child] = id.split(':'),
      i = Number(value),
      r = rows()[s.target],
      right = e.button === 2,
      dir = right ? -1 : 1;
    if (right && !['mode', 'native', 'submode'].includes(kind)) return;
    let reset = false,
      jump = null;

    if (s.record) {
      commit([kind === 'v' ? value : '鼠标左键']);
    } else
      switch (kind) {
        case 'disable':
          profile().native = true;
          s.modal = '';
          break;
        case 'restore':
          s.restore = value;
          s.modal = 'restore';
          break;
        case 'yes':
          if (s.restore === '恢复默认设置') profile().opts = fresh().opts;
          else profile().rows = fresh().rows;
          s.modal = '';
          break;
        case 'kb':
          s.kb = !s.kb;
          break;
        case 'sort':
          s.sort = (s.sort + 1) % 4;
          reset = true;
          break;
        case 'filter':
          s.filter = (s.filter + 1) % 3;
          reset = true;
          break;
        case 'settings':
          s.page = 'settings';
          reset = true;
          break;
        case 'about':
          s.page = 'about';
          reset = true;
          break;
        case 'custom':
          s.page = 'custom';
          s.query = '';
          reset = true;
          break;
        case 'close':
          s.page = 'closed';
          break;
        case 'open':
          s.page = 'list';
          break;
        case 'tab':
          s.tab = i;
          reset = true;
          break;
        case 'board':
          s.board = i;
          break;
        case 'single':
          s.single = !s.single;
          break;
        case 'nav':
          s.page = 'list';
          s.cat = i;
          s.query = '';
          s.fold = s.fold.filter((x) => x !== i);
          jump = '[data-cat="' + i + '"]';
          break;
        case 'fold':
          s.fold = s.fold.includes(i) ? s.fold.filter((x) => x !== i) : [...s.fold, i];
          break;
        case 'native':
          if (right || e.shiftKey) {
            if (profile().native) profile().native = false;
            else s.modal = 'native';
          } else return action('nav:0');
          break;
        case 'v': {
          s.page = 'list';
          reset = true;
          if (s.filter === 2) s.filter = 0;
          if (e.altKey) {
            const j = rows().findIndex((q) => q.key.split(' + ').includes(value));
            if (j >= 0) {
              s.cat = rows()[j].cat;
              s.query = '';
              s.fold = [];
              s.filter = 0;
              jump = '[data-row="' + j + '"]';
            }
          } else s.query = '#{' + value + '}';
          break;
        }
        case 'bind':
        case 'subkey':
          s.record = id;
          captured = [];
          break;
        case 'mode':
          if (e.shiftKey) {
            s.target = i;
            s.modal = 'options';
            s.drop = false;
          } else assignMode(rows()[i], (rows()[i].mode + dir + 6) % 6);
          break;
        case 'reset':
          rows()[i].key = rows()[i].original;
          if (!rows()[i].key) s.modal = '';
          assignMode(rows()[i], 0);
          if (e.shiftKey) rows()[i].sub = [];
          break;
        case 'dropdown':
          s.drop = !s.drop;
          break;
        case 'choose':
          assignMode(r, i);
          s.drop = false;
          break;
        case 'pick':
          s.target = i;
          s.drop = false;
          break;
        case 'expand':
          rows()[i].expanded = !rows()[i].expanded;
          break;
        case 'sub': {
          const parent = rows()[i];
          const sub = row(parent.name, '', parent.cat);
          sub.mode = parent.mode === 5 ? 0 : parent.mode;
          parent.sub.push(sub);
          parent.expanded = true;
          break;
        }
        case 'remove':
          rows()[i].sub.splice(child, 1);
          break;
        case 'submode':
          rows()[i].sub[child].mode = (rows()[i].sub[child].mode + dir + 5) % 5;
          break;
        case 'resetAdv':
          assignMode(r, 0);
          r.timing = {};
          r.alias = '';
          break;
        case 'join':
          assignMode(rows()[i], 5);
          break;
        case 'move': {
          const wheel = rows()
            .filter((q) => q.mode === 5 && q.key === r.key)
            .sort((a, b) => a.order - b.order);
          exchange(r, wheel[(wheel.indexOf(r) + i + wheel.length) % wheel.length]);
          break;
        }
        case 'wheel':
          for (const q of [r, ...peers(r)]) if (rows().includes(q) && !native(q)) assignMode(q, 5);
          break;
        case 'default':
          r.def = !r.def;
          peers(r).forEach((q) => (q.def = false));
          break;
        case 'back':
          s.modal = '';
          s.drop = false;
          break;
        case 'profile':
        case 'create':
        case 'newprofile':
          s.modal = kind;
          break;
        case 'confirm': {
          const name = find('article input').value.trim();
          if (!name) return;
          if (s.modal === 'create') rows().push(row(name, '', 7));
          else {
            s.names.push(name);
            s.profiles.push(structuredClone(profile()));
            s.include.push(false);
          }
          s.modal = '';
          break;
        }
        case 'include':
          s.include[i] = !s.include[i];
          break;
        case 'switch':
          s.current = i;
          s.modal = '';
          break;
        case 'short':
          s.short = s.short === s.names.length - 1 ? -1 : s.short + 1;
          break;
        case 'theme':
          profile().theme = i;
          break;
        case 'opt': {
          const opts = profile().opts;
          opts[value] = value === '侧边栏图标' ? (opts[value] + 1) % 4 : !opts[value];
          break;
        }
        default:
          return;
      }
    progress(id);
    render(reset, true);
    if (jump) {
      const node = find(jump);
      if (node) {
        find('.pane').scrollTop = node.offsetTop;
        node.animate([{ background: '#945273' }, {}], 550);
      }
    }
  }
  ui.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) action(b.dataset.id, e);
    else if (e.target.matches('.shade')) action('back');
  });
  ui.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const b = e.target.closest('button:not(:disabled)');
    if (b) action(b.dataset.id, e);
  });
  ui.addEventListener('pointerdown', (e) => {
    if (!s.record || e.target.closest('[data-id^="v:"]')) return;
    e.preventDefault();
    commit([['鼠标左键', '鼠标中键', '鼠标右键', '鼠标4', '鼠标5'][e.button] || '鼠标' + (e.button + 1)]);
    progress('mouse');
    render(false, true);
  });
  const keyName = (e) =>
    ({
      Escape: 'Esc',
      Space: '空格',
      ShiftLeft: '左Shift',
      ShiftRight: '右Shift',
      ControlLeft: '左Ctrl',
      ControlRight: '右Ctrl',
      AltLeft: '左Alt',
      AltRight: '右Alt',
      Backspace: '←',
      ArrowUp: '↑',
      ArrowDown: '↓',
      ArrowLeft: '←',
      ArrowRight: '→',
      CapsLock: 'Caps',
    })[e.code] || (/^(Key|Digit)/.test(e.code) ? e.code.replace(/^(Key|Digit)/, '') : e.key);
  ui.addEventListener('keydown', (e) => {
    if (s.record) {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat && !captured.includes(keyName(e))) captured.push(keyName(e));
      find('[data-id="' + s.record + '"]').textContent = captured.join(' + ');
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      if (s.modal) action('back');
      else if (e.target.matches('input')) ui.focus();
      else action(s.kb ? 'kb' : 'close');
    } else if (e.ctrlKey && e.code === 'KeyF') {
      e.preventDefault();
      find('.search')?.focus();
    }
  });
  ui.addEventListener('keyup', (e) => {
    if (s.record && captured.includes(keyName(e))) {
      commit(captured);
      progress('typed');
      render(false, true);
    }
  });
  ui.addEventListener('input', (e) => {
    const input = e.target;
    if (input.hasAttribute('data-alias')) {
      rows()[s.target].alias = input.value;
      const q = rows()[s.target];
      find('.wheel .on').textContent = (q.alias || q.name) + (q.def ? ' ★' : '');
    } else if (input.matches('.search')) {
      s.query = input.value;
      s.page = 'list';
      s.fold = [];
      find('aside .simulation div').textContent = pageNote();
      find('.pane').innerHTML = list() || '<p>没有匹配的按键</p>';
      find('.pane').scrollTop = 0;
      guide();
    } else if (input.dataset.option) {
      const opts = s.modal === 'options' ? (rows()[s.target].timing ??= {}) : profile().opts;
      opts[input.dataset.option] = Number(input.value);
      input.nextElementSibling.textContent = input.value + ' ms';
    }
  });
  ui.addEventListener('dragstart', (e) => {
    drag = e.target.closest('[data-slot]')?.dataset.slot ?? e.target.closest('.card')?.dataset.index;
    if (drag != null) e.dataTransfer.setData('text/plain', drag);
  });
  ui.addEventListener('dragover', (e) => {
    if (e.target.closest('.card,[data-slot]')) e.preventDefault();
  });
  ui.addEventListener('drop', (e) => {
    e.preventDefault();
    const slot = e.target.closest('[data-slot]')?.dataset.slot;
    if (slot != null && drag != null) {
      exchange(rows()[drag], rows()[slot]);
      drag = null;
      render();
      return;
    }
    const to = e.target.closest('.card')?.dataset.index;
    if (to == null || drag == null) return;
    const active = profile(),
      short = s.profiles[s.short];
    for (const a of [s.names, s.profiles, s.include]) a.splice(to, 0, ...a.splice(drag, 1));
    drag = null;
    s.current = s.profiles.indexOf(active);
    s.short = s.profiles.indexOf(short);
    render();
  });
  ui.addEventListener('dragend', () => (drag = null));
  ui.addEventListener('pointermove', (e) => {
    const title = e.target.closest('[data-tip]')?.dataset.tip;
    tip.hidden = !profile().opts['开启 Tooltip'] || !title || s.record || e.pointerType === 'touch';
    if (tip.hidden) return;
    tip.textContent = title;
    const rect = host.getBoundingClientRect();
    tip.style.left = Math.min(e.clientX - rect.x + 10, rect.width - tip.offsetWidth - 4) + 'px';
    tip.style.top = Math.min(e.clientY - rect.y + 16, rect.height - tip.offsetHeight - 4) + 'px';
  });
  ui.addEventListener('pointerleave', () => (tip.hidden = true));
  const targets = [
    ['filter', 'filter', 'filter'],
    ['kb', 'v:R', 'bind:0', 'v:G', 'kb'],
    ['mode:0', 'mode:0', 'mode:0', 'back', 'sub:0'],
    ['mode:0', 'wheel', 'default'],
    ['settings', 'tab:1', 'profile', 'back', 'tab:5'],
    ['native', 'disable', 'native'],
  ];
  const summaries = [
    '全部 → 冲突 → 未绑定。继续试试排序按钮，它会同时调整左侧分类和右侧列表。',
    '清空搜索框就能看见改绑后的地图。点重置图标可以恢复原键位。',
    '点新一行的「未绑定」录入快捷键。加号变成了折叠箭头，展开后可在下方继续添加。',
    '地图已设为短按默认。游戏中按住 R 达到长按阈值即可打开轮盘。',
    '点主题切换配色，也可以返回档案页拖动卡片。',
    '已恢复 Erbium 管理。现在可以自由练习了。',
  ];
  const nav = (k) => $('[data-nav="' + k + '"]');
  let checkpoint;
  function start(n) {
    lesson = n;
    step = 0;
    history = [];
    captured = [];
    s = initial();
    if (n === 2) rows()[0].key = 'G';
    checkpoint = structuredClone(s);
    render(true);
  }
  function progress(id) {
    if (lesson < 0) return;
    const target = targets[lesson][step];
    if (!target) return;
    const ok = [
      () => id === 'filter' && s.filter === [1, 2, 0][step],
      () =>
        [s.kb, s.query === '#{R}', s.record === 'bind:0', rows()[0].key === 'G' && !s.record, !s.kb][step],
      () =>
        [
          rows()[0].mode === 1,
          rows()[0].mode === 2,
          s.modal === 'options' && s.target === 0,
          !s.modal,
          rows()[0].sub.length > 0,
        ][step],
      () =>
        [
          s.modal === 'options' && s.target === 0,
          rows()[0].mode === 5 && rows()[1].mode === 5,
          rows()[0].def,
        ][step],
      () => id === target,
      () => [s.modal === 'native', profile().native, !profile().native][step],
    ][lesson]();
    if (ok && (id === target || target === 'v:G')) {
      history.push(checkpoint);
      step++;
      checkpoint = structuredClone(s);
    }
  }
  function guide() {
    const free = lesson < 0,
      cur = lessons[lesson]?.[1][step],
      target = targets[lesson]?.[step];
    const node = target && find('[data-id="' + target + '"]');
    node?.classList.add('goal');
    $('.et-step').textContent = free
      ? '自由练习'
      : lessons[lesson][0] + ' · ' + (cur ? step + 1 + ' / ' + targets[lesson].length : '完成');
    $('.et-bub').textContent = free
      ? '悬停查看操作提示。点键位后按下组合键，松开完成录入，按 Esc 解除绑定。'
      : cur?.[2] || summaries[lesson];
    $('.et-fill').style.width = (free ? 100 : (step / targets[lesson].length) * 100) + '%';
    nav('act').textContent = cur?.[1] || (lesson === 5 ? '自由练习' : '下一课');
    nav('prev').hidden = !step;
    nav('act').hidden = free;
    nav('next').hidden = !cur;
    nav('all').hidden = free;
    nav('all').textContent = '退出引导';
    nav('re').hidden = false;
    nav('re').textContent = free ? '重置练习' : '重来本课';
    tabs.forEach((b, i) => b.setAttribute('aria-current', String(i - 1 === lesson)));
  }
  function assist() {
    const id = targets[lesson]?.[step];
    if (!id) return start(lesson === 5 ? -1 : lesson + 1);
    s = structuredClone(checkpoint);
    captured = [];
    action(id, { shiftKey: id === 'native' || (id === 'mode:0' && (lesson === 3 || step === 2)) });
  }
  const tabs = ['自由练习', ...lessons.map((l) => l[0])].map((name, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.className = 'et-btn';
    b.onclick = () => start(i - 1);
    $('.et-lessons').append(b);
    return b;
  });
  nav('act').onclick = nav('next').onclick = assist;
  nav('prev').onclick = () => {
    if (step) {
      s = structuredClone(history.pop());
      step--;
      checkpoint = structuredClone(s);
      captured = [];
      render(true);
    }
  };
  nav('re').onclick = () => start(lesson);
  nav('all').onclick = () => {
    lesson = -1;
    step = 0;
    render();
  };
  const full = document.createElement('button');
  full.className = 'et-btn';
  full.textContent = '全屏练习';
  full.type = 'button';
  full.onclick = () => $('.et-stage').requestFullscreen();
  if (document.fullscreenEnabled) $('.et-ctr').append(full);
  start(0);
})();
