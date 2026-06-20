const CACHE = 'medi-v1';
let storedMeds = [];

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(clients.claim()));

// 메인 앱에서 약 목록 전달받기
self.addEventListener('message', e => {
  if (e.data?.type === 'SET_MEDS') {
    storedMeds = e.data.meds || [];
  }
});

// 알림 버튼 클릭 처리
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const { medId, timeIdx, dateKey } = e.notification.data || {};

  if (e.action === 'taken') {
    // 앱이 열려 있으면 복용 처리 메시지 전달
    e.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
        if (list.length > 0) {
          list[0].postMessage({ type: 'MARK_TAKEN', medId, timeIdx, dateKey });
          return list[0].focus();
        }
        return clients.openWindow(`./?alarm=${medId}:${timeIdx}:${dateKey}`);
      })
    );
  } else {
    // 알림 클릭 시 앱 열기
    e.waitUntil(
      clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
        if (list.length > 0) return list[0].focus();
        return clients.openWindow(`./?alarm=${medId}:${timeIdx}:${dateKey}`);
      })
    );
  }
});
