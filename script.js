const photos = [
  {
    title: '个人形象',
    desc: '用一张正式而自然的照片作为主页视觉入口，展示真实的个人状态。',
    tags: ['个人', '形象', '展示'],
    image: 'imgs/photo1.jpg'
  },
  {
    title: '创意瞬间',
    desc: '更具视觉冲击力的风格照片，让主页在简洁之外保留鲜明记忆点。',
    tags: ['创意', '色彩', '风格'],
    image: 'imgs/photo2.png'
  },
  {
    title: '日常记录',
    desc: '保留生活里真实、自然的一面，让个人主页更有温度和亲近感。',
    tags: ['日常', '记录', '真实'],
    image: 'imgs/photo3.jpg'
  },
  {
    title: '正式状态',
    desc: '以更沉稳的形象展示个人气质，适合作为职业展示或社交入口。',
    tags: ['正式', '职业', '气质'],
    image: 'imgs/photo4.jpg'
  }
];

const quickPrompts = [
  '你是谁？',
  '你平时喜欢什么？',
  '最近在做什么？',
  '介绍一下你的作品',
  '你有哪些社交账号？'
];

const socialLinks = [
  { name: 'GitHub', desc: '代码仓库、开源项目和技术记录。', url: 'https://github.com/' },
  { name: 'X / Twitter', desc: '实时动态、观点和碎片化分享。', url: 'https://x.com/' },
  { name: 'Instagram', desc: '照片、生活方式和视觉内容。', url: 'https://www.instagram.com/' },
  { name: 'B站', desc: '视频、作品展示和内容发布。', url: 'https://www.bilibili.com/' }
];

const messagesEl = document.getElementById('messages');
const composer = document.getElementById('composer');
const input = document.getElementById('messageInput');
const quickAsks = document.getElementById('quickAsks');
const carouselTrack = document.getElementById('carouselTrack');
const thumbList = document.getElementById('thumbList');
const socialGrid = document.getElementById('socialGrid');
const prevPhoto = document.getElementById('prevPhoto');
const nextPhoto = document.getElementById('nextPhoto');
const navLinks = Array.from(document.querySelectorAll('.nav-links a'));

let activePhoto = 0;
let autoTimer = null;
let typingNode = null;

function renderPhotos() {
  carouselTrack.innerHTML = '';
  thumbList.innerHTML = '';

  photos.forEach((photo, index) => {
    const slide = document.createElement('article');
    slide.className = `carousel-slide${index === activePhoto ? ' active' : ''}`;
    slide.innerHTML = `
      <div class="carousel-image" style="background-image:url('${photo.image}')"></div>
      <div class="carousel-caption">
        <div class="carousel-meta">
          <span class="tag">#${String(index + 1).padStart(2, '0')}</span>
          ${photo.tags.map((tag) => `<span class="tag">${tag}</span>`).join('')}
        </div>
        <h3>${photo.title}</h3>
        <p>${photo.desc}</p>
      </div>
    `;
    carouselTrack.appendChild(slide);

    const thumb = document.createElement('button');
    thumb.className = `thumb${index === activePhoto ? ' active' : ''}`;
    thumb.type = 'button';
    thumb.innerHTML = `
      <div class="thumb-img" style="background-image:url('${photo.image}')"></div>
      <div>
        <strong>${photo.title}</strong>
        <span>${photo.desc}</span>
      </div>
    `;
    thumb.addEventListener('click', () => setPhoto(index));
    thumbList.appendChild(thumb);
  });
}

function setPhoto(index) {
  activePhoto = (index + photos.length) % photos.length;
  renderPhotos();
  restartAutoRotate();
}

function nextPhotoSlide() {
  setPhoto(activePhoto + 1);
}

function prevPhotoSlide() {
  setPhoto(activePhoto - 1);
}

function startAutoRotate() {
  if (autoTimer) return;
  autoTimer = setInterval(() => {
    activePhoto = (activePhoto + 1) % photos.length;
    renderPhotos();
  }, 4500);
}

function stopAutoRotate() {
  if (autoTimer) clearInterval(autoTimer);
  autoTimer = null;
}

function restartAutoRotate() {
  stopAutoRotate();
  startAutoRotate();
}

function addMessage(role, text) {
  const node = document.createElement('div');
  node.className = `message ${role}`;
  node.textContent = text;
  messagesEl.appendChild(node);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function addTyping() {
  removeTyping();
  typingNode = document.createElement('div');
  typingNode.className = 'message ai';
  typingNode.innerHTML = '<span class="typing"><span></span><span></span><span></span></span>';
  messagesEl.appendChild(typingNode);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function removeTyping() {
  if (typingNode) typingNode.remove();
  typingNode = null;
}

function generateReply(text) {
  const lower = text.toLowerCase();

  if (/你是谁|介绍.*你|who are you/.test(lower)) {
    return '我是这个主页的 AI 分身，负责介绍主人、回答访客问题，并带你快速了解照片、作品和社交账号。';
  }

  if (/喜欢|爱好|兴趣/.test(text)) {
    return '我通常会帮主人整理内容、展示照片、回答访客消息，也会保留一种简洁、科技感的表达风格。';
  }

  if (/最近|在做什么|忙什么/.test(text)) {
    return '最近主要在完善个人主页的内容结构、照片展示和对话体验，让页面更像一个可互动的数字名片。';
  }

  if (/作品|项目/.test(text)) {
    return '作品展示区可以扩展成项目卡片、技能标签、时间线或链接合集。如果你愿意，我也可以继续帮你细化这个部分。';
  }

  if (/社交|账号|链接/.test(text)) {
    return '页面底部会放社交媒体入口，例如 GitHub、X、Instagram 和 B 站，方便访客快速跳转联系。';
  }

  if (/照片|轮播|图片/.test(text)) {
    return '照片轮播区会自动播放，也支持手动切换和缩略图跳转。它会是页面里最有视觉记忆点的部分之一。';
  }

  return `收到你的问题：“${text}”。如果你愿意，我可以继续根据这个主页方案，帮你细化某个区域的文案、布局或交互。`;
}

function handleSend(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  addMessage('user', trimmed);
  input.value = '';
  addTyping();

  setTimeout(() => {
    removeTyping();
    addMessage('ai', generateReply(trimmed));
  }, 700);
}

function renderQuickPrompts() {
  quickAsks.innerHTML = '';

  quickPrompts.forEach((item) => {
    const btn = document.createElement('button');
    btn.className = 'pill';
    btn.type = 'button';
    btn.textContent = item;
    btn.addEventListener('click', () => handleSend(item));
    quickAsks.appendChild(btn);
  });
}

function renderSocials() {
  socialGrid.innerHTML = '';

  socialLinks.forEach((item) => {
    const a = document.createElement('a');
    a.className = 'social-card';
    a.href = item.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.innerHTML = `
      <strong>${item.name}</strong>
      <span>${item.desc}</span>
    `;
    socialGrid.appendChild(a);
  });
}

function initChat() {
  addMessage('ai', '你好，我是这个主页的 AI 助手。你可以问我关于主人、照片、作品、兴趣或社交媒体的任何问题。');
}

composer.addEventListener('submit', (event) => {
  event.preventDefault();
  handleSend(input.value);
});

input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    handleSend(input.value);
  }
});

prevPhoto.addEventListener('click', prevPhotoSlide);
nextPhoto.addEventListener('click', nextPhotoSlide);

document.getElementById('carouselMain').addEventListener('mouseenter', stopAutoRotate);
document.getElementById('carouselMain').addEventListener('mouseleave', startAutoRotate);

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.forEach((item) => item.classList.remove('active'));
    link.classList.add('active');
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === id);
        });
      }
    });
  },
  { rootMargin: '-40% 0px -50% 0px', threshold: 0.05 }
);

['home', 'photos', 'chat', 'social'].forEach((id) => {
  const section = document.getElementById(id);
  if (section) observer.observe(section);
});

renderPhotos();
renderQuickPrompts();
renderSocials();
initChat();
startAutoRotate();

window.addEventListener('beforeunload', stopAutoRotate);