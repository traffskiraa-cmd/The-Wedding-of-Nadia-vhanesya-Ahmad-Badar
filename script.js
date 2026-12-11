document.body.classList.add('locked');

// Use only the public anon/publishable key here, never a service_role key.
const SUPABASE_URL = 'https://oywenckvksmkpygfgszg.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_KfJOsbM7EOo2AG4FaUSXzA_MpXK_z4q';
const GUESTBOOK_TABLE = 'guestbook_entries';
const MUSIC_START_SECONDS = 171;

const opening = document.getElementById('opening');
const openButton = document.getElementById('openInvitation');
const hero = document.getElementById('home');
const weddingAudio = document.getElementById('weddingAudio');
const musicToggle = document.getElementById('musicToggle');
const musicStatus = document.getElementById('musicStatus');
let invitationOpened = false;
let musicStartAttempted = false;
let metadataWaitRegistered = false;

function updateMusicToggle(isPlaying) {
  musicToggle.classList.toggle('is-playing', isPlaying);
  musicToggle.setAttribute('aria-pressed', String(isPlaying));
  musicToggle.setAttribute('aria-label', isPlaying ? 'Jeda musik' : 'Putar musik');
  musicToggle.title = isPlaying ? 'Jeda musik' : 'Putar musik';
}

function pauseWeddingMusic() {
  if (!weddingAudio.paused) {
    weddingAudio.pause();
    musicStatus.textContent = 'Musik dijeda karena halaman tidak aktif.';
  }
}



function startWeddingMusic() {
  if (!invitationOpened || musicStartAttempted || document.hidden || !document.hasFocus()) return;

  if (weddingAudio.readyState < HTMLMediaElement.HAVE_METADATA) {
    musicStatus.textContent = 'Audio sedang disiapkan. Pemutaran akan dicoba sebentar lagi...';

    if (!metadataWaitRegistered) {
      metadataWaitRegistered = true;
      weddingAudio.addEventListener('loadedmetadata', () => {
        metadataWaitRegistered = false;
        startWeddingMusic();
      }, { once: true });
    }
    return;
  }

  const targetTime = MUSIC_START_SECONDS;

  if (!Number.isFinite(weddingAudio.duration) || weddingAudio.duration <= targetTime) {
    musicStatus.textContent = 'Durasi audio tidak sesuai. Periksa file musik.';
    console.error('Durasi audio:', weddingAudio.duration);
    return;
  }

  musicStartAttempted = true;
  musicStatus.textContent = 'Menyiapkan musik dari menit 2:51...';

  const playFromTarget = () => {
    weddingAudio.removeEventListener('seeked', playFromTarget);

    weddingAudio.play().catch(error => {
      if (error.name === 'AbortError') return;

      console.error('Audio tidak dapat diputar:', error);
      musicStatus.textContent = 'Autoplay diblokir browser. Tekan ikon musik untuk memutar.';
    });
  };

  weddingAudio.addEventListener('seeked', playFromTarget, { once: true });
  weddingAudio.currentTime = targetTime;
}



weddingAudio.addEventListener('play', () => {
  updateMusicToggle(true);
  musicStatus.textContent = weddingAudio.currentTime >= MUSIC_START_SECONDS
    ? 'Sedang memutar “Sampai Jadi Debu” setelah intro.'
    : 'Sedang memutar “Sampai Jadi Debu” dari awal.';
});

weddingAudio.addEventListener('pause', () => {
  updateMusicToggle(false);
  if (!weddingAudio.ended) musicStatus.textContent = 'Musik dijeda.';
});

weddingAudio.addEventListener('ended', () => {
  updateMusicToggle(false);
  musicStatus.textContent = 'Lagu selesai.';
});

weddingAudio.addEventListener('error', () => {
  console.error('File audio gagal dimuat:', weddingAudio.error);
  musicStatus.textContent = 'File musik tidak dapat dimuat. Periksa file audio di proyek.';
});

musicToggle.addEventListener('click', () => {
  if (weddingAudio.paused) {
    weddingAudio.play().catch(error => {
      if (error.name === 'AbortError') return;
      console.error('Audio tidak dapat diputar:', error);
      musicStatus.textContent = 'Musik tidak dapat diputar. Periksa file audio di proyek.';
    });
  } else {
    weddingAudio.pause();
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') pauseWeddingMusic();
});
document.addEventListener('freeze', pauseWeddingMusic);
window.addEventListener('pagehide', pauseWeddingMusic);
window.addEventListener('blur', pauseWeddingMusic);

openButton.addEventListener('click', () => {
  if (invitationOpened) return;

  invitationOpened = true;
  openButton.disabled = true;
  opening.classList.add('hide');
  hero.querySelectorAll('img[data-src]').forEach(image => {
    image.src = image.dataset.src;
    image.removeAttribute('data-src');
  });
  hero.classList.add('is-active');
  nav.classList.add('show');
  musicToggle.classList.add('show');
  musicToggle.disabled = false;
  startWeddingMusic();
  document.body.classList.remove('locked');
});

const nav = document.getElementById('nav');
const navLinks = [...document.querySelectorAll('.nav-link')];
const sections = navLinks.map(link => document.querySelector(link.getAttribute('href')));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    if (section && window.scrollY >= section.offsetTop - 180) current = '#' + section.id;
  });
  navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === current));
}, { passive: true });

const weddingDate = new Date('2026-12-27T08:00:00+07:00').getTime();
function updateCountdown() {
  const distance = weddingDate - Date.now();
  const safeDistance = Math.max(distance, 0);
  document.getElementById('days').textContent = String(Math.floor(safeDistance / 86400000)).padStart(3, '0');
  document.getElementById('hours').textContent = String(Math.floor((safeDistance / 3600000) % 24)).padStart(2, '0');
  document.getElementById('minutes').textContent = String(Math.floor((safeDistance / 60000) % 60)).padStart(2, '0');
  document.getElementById('seconds').textContent = String(Math.floor((safeDistance / 1000) % 60)).padStart(2, '0');
}
updateCountdown();
setInterval(updateCountdown, 1000);

const rsvpForm = document.getElementById('rsvpForm');
const formStatus = document.getElementById('formStatus');
const guestbookList = document.getElementById('guestbookList');
const guestbookStatus = document.getElementById('guestbookStatus');

function isSupabaseConfigured() {
  return /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(SUPABASE_URL)
    && SUPABASE_ANON_KEY.length > 20;
}

function supabaseHeaders(extraHeaders = {}) {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    ...extraHeaders
  };
}

function makeGuestEntry(entry) {
  const article = document.createElement('article');
  article.className = 'guest-entry';

  const header = document.createElement('div');
  header.className = 'guest-entry-header';

  const name = document.createElement('h3');
  name.textContent = entry.guest_name;

  const badge = document.createElement('span');
  const isAttending = entry.attendance === 'Hadir';
  badge.className = `attendance-badge${isAttending ? '' : ' absent'}`;
  badge.textContent = isAttending ? 'Akan hadir' : 'Berhalangan hadir';

  header.append(name, badge);
  article.append(header);

  if (entry.message) {
    const message = document.createElement('p');
    message.className = 'guest-entry-message';
    message.textContent = `“${entry.message}”`;
    article.append(message);
  }

  const meta = document.createElement('p');
  meta.className = 'guest-entry-meta';
  const guestCount = isAttending ? ` · ${entry.guest_count} orang` : '';
  const createdAt = new Date(entry.created_at);
  const date = Number.isNaN(createdAt.getTime())
    ? ''
    : ` · ${new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(createdAt)}`;
  meta.textContent = `Konfirmasi kehadiran${guestCount}${date}`;
  article.append(meta);

  return article;
}

async function loadGuestbook() {
  if (!isSupabaseConfigured()) {
    guestbookStatus.textContent = 'Buku tamu belum terhubung. Atur URL dan anon key Supabase di script.js, lalu jalankan supabase-setup.sql.';
    return;
  }

  guestbookStatus.textContent = 'Memuat ucapan...';
  try {
    const query = new URLSearchParams({
      select: 'guest_name,guest_count,attendance,message,created_at',
      order: 'created_at.desc',
      limit: '100'
    });
    const response = await fetch(`${SUPABASE_URL}/rest/v1/${GUESTBOOK_TABLE}?${query}`, {
      headers: supabaseHeaders()
    });

    if (!response.ok) {
      throw new Error(`Supabase merespons ${response.status}`);
    }

    const entries = await response.json();
    guestbookList.replaceChildren(...entries.map(makeGuestEntry));
    guestbookStatus.textContent = entries.length
      ? `Menampilkan ${entries.length} konfirmasi terbaru. Status kehadiran merupakan konfirmasi dari tamu.`
      : 'Belum ada ucapan. Jadilah yang pertama mengirimkan doa.';
  } catch (error) {
    console.error('Gagal memuat buku tamu:', error);
    guestbookStatus.textContent = 'Ucapan belum dapat dimuat. Periksa konfigurasi dan koneksi Supabase, lalu coba muat ulang halaman.';
  }
}

rsvpForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!isSupabaseConfigured()) {
    formStatus.textContent = 'Konfirmasi belum dapat disimpan. Hubungkan URL dan anon key Supabase terlebih dahulu.';
    return;
  }

  const submit = rsvpForm.querySelector('.submit-button');
  const formData = new FormData(rsvpForm);
  const guestName = String(formData.get('name') || '').trim();
  const message = String(formData.get('message') || '').trim();
  const guestCount = Number(formData.get('guests'));
  const entry = {
    guest_name: guestName,
    guest_count: guestCount,
    attendance: String(formData.get('attendance')),
    message
  };

  if (!Number.isSafeInteger(guestCount) || guestCount < 1) {
    formStatus.textContent = 'Jumlah tamu harus berupa bilangan bulat minimal 1 orang.';
    return;
  }

  if (!guestName || guestName.length > 80 || message.length > 500) {
    formStatus.textContent = 'Periksa kembali nama (maksimal 80 karakter) dan ucapan (maksimal 500 karakter).';
    return;
  }

  submit.disabled = true;
  submit.textContent = 'Mengirim...';
  formStatus.textContent = '';
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/${GUESTBOOK_TABLE}`, {
      method: 'POST',
      headers: supabaseHeaders({
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      }),
      body: JSON.stringify(entry)
    });

    if (!response.ok) {
      throw new Error(`Supabase merespons ${response.status}`);
    }

    rsvpForm.reset();
    formStatus.textContent = 'Terima kasih. Konfirmasi dan ucapan Anda berhasil dibagikan.';
    await loadGuestbook();
  } catch (error) {
    console.error('Gagal mengirim konfirmasi:', error);
    formStatus.textContent = 'Konfirmasi belum berhasil dikirim. Silakan periksa koneksi dan coba lagi.';
  } finally {
    submit.disabled = false;
    submit.textContent = 'Konfirmasi';
  }
});

document.querySelectorAll('.bank-account .copy-button').forEach(button => {
  button.addEventListener('click', async () => {
    const bankAccount = button.closest('.bank-account');
    const number = bankAccount.querySelector('.account-number').textContent.trim();
    const status = bankAccount.querySelector('.copy-status');
    try {
      await navigator.clipboard.writeText(number);
      status.textContent = 'Nomor rekening berhasil disalin.';
    } catch (error) {
      console.error('Gagal menyalin nomor rekening:', error);
      status.textContent = `Tidak dapat menyalin otomatis. Silakan salin: ${number}`;
    }
  });
});

loadGuestbook();
