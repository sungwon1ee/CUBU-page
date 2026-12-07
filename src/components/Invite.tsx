import { LangPicker, useDocumentMeta, useLang, useText, type Lang } from "../i18n";
import { COMMON } from "../strings";
import { StoreBadges } from "./AppStoreBadge";
import { Footer } from "./Footer";
import { Grain } from "./Grain";

// 놀러 가기 초대 링크(https://cubu.page/r/코드)가 여는 페이지. 앱이 깔려 있으면 Universal Link로 앱이 바로 열리고,
// 여기까지 오는 건 앱이 없거나 링크를 앱 밖(메신저 안 브라우저 등)에서 연 경우다.
// 코드 글자는 앱의 RoomShare / relay의 ALPHABET과 같다(0/O, 1/I 없음).
// 앱이 없던 친구는 설치하고 나면 이 링크를 잊는다: 배지 바로 위에서 설치한 뒤 링크를 다시 누르라고 적는다
// (그래야 친구 집으로 가고, 초대한 사람이 초대 티켓을 받는다).
const CODE = /^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{6}$/;

/** 주소 끝의 코드. 개발 서버에서는 ?code=로도 받는다 */
function codeFromUrl(): string | null {
  const last = location.pathname.split("/").filter(Boolean).pop() ?? "";
  const raw = (new URLSearchParams(location.search).get("code") ?? last).toUpperCase();
  return CODE.test(raw) ? raw : null;
}

// 페이지 위쪽에 CUBU 로고가 있다: 본문에서는 이름을 되풀이하지 않고 "앱"이라고 한다.
// `meta`는 화면에 쓰지 않는 페이지 설명(검색·미리보기용)이라 앱 이름을 넣는다
const TEXT: Record<Lang, { title: string; meta: string; open: string; hint: string; noApp: string; bad: string }> = {
  ko: {
    title: "친구 집에 초대받았어요",
    meta: "CUBU에서 이 집에 놀러 갈 수 있어요.",
    open: "앱에서 열기",
    hint: "열리지 않으면\n놀러 가기에 위 코드를 넣어 주세요.",
    noApp: "앱이 아직 없다면\n설치한 뒤 이 링크를 다시 눌러 주세요.",
    bad: "초대 코드를 읽지 못했어요. 받은 링크를 다시 확인해 주세요.",
  },
  en: {
    title: "You're invited to a friend's house",
    meta: "You can visit this house in CUBU.",
    open: "Open in the app",
    hint: "If it doesn't open, enter the code above in Visit.",
    noApp: "Don't have the app yet?\nInstall it, then tap this link again.",
    bad: "This invite code couldn't be read. Please check the link you got.",
  },
  ja: {
    title: "友だちの家に招待されました",
    meta: "CUBUでこの家に遊びに行けます。",
    open: "アプリで開く",
    hint: "開かないときは\n「遊びに行く」にコードを入れてください。",
    noApp: "アプリがまだなければ、インストール後に\nこのリンクをもう一度押してください。",
    bad: "招待コードを読み取れませんでした。受け取ったリンクをもう一度確認してください。",
  },
  es: {
    title: "Te invitaron a la casa de un amigo",
    meta: "Puedes visitar esta casa en CUBU.",
    open: "Abrir en la app",
    hint: "Si no se abre, escribe el código de arriba en Visitar.",
    noApp: "¿Aún no tienes la app?\nInstálala y vuelve a tocar este enlace.",
    bad: "No se pudo leer el código de invitación. Revisa el enlace que te enviaron.",
  },
};

/** 글에 적은 줄바꿈(\n)에서 줄을 나눈다: 말이 이어지는 곳에서 줄이 갈리지 않게 */
function lines(text: string) {
  return text.split("\n").flatMap((line, i) => (i ? [<br key={i} />, line] : [line]));
}

export function Invite() {
  const { lang } = useLang();
  const t = useText(TEXT);
  const code = codeFromUrl();
  useDocumentMeta(t.title, t.meta);
  return (
    <>
      <Grain />
      <nav className="nav nav--scrolled nav--plain">
        <a className="nav__brand" href="/" aria-label={COMMON[lang].home}>
          <img src="/apple-touch-icon.png" alt="" width={36} height={36} />
          <span>CUBU</span>
        </a>
        <div className="nav__end">
          <LangPicker />
        </div>
      </nav>
      <main className="invite">
        <div className="snap invite__card">
          <span className="tape" />
          <h1 className="invite__title">{t.title}</h1>
          {code ? (
            <>
              <p className="invite__code" aria-label={code.split("").join(" ")}>
                {code}
              </p>
              <a className="invite__open" href={`cubu://r/${code}`}>
                {t.open}
              </a>
              <p className="invite__hint">{lines(t.hint)}</p>
            </>
          ) : (
            <p>{t.bad}</p>
          )}
        </div>
        <div className="invite__get">
          <p>{lines(t.noApp)}</p>
          <StoreBadges />
        </div>
      </main>
      <Footer />
    </>
  );
}
