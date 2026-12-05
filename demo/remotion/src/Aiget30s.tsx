/**
 * aiget 30초 세로 데모 (1080x1920, 24fps, 30s)
 * 컷 길이·문구 정본: demo/storyboard_30s.md — 여기 값을 바꾸면 그 문서도 같이 고친다.
 *
 * Stitch 화면을 넣으려면 staticFile("screens/landing.png") 등으로 바꾸고
 * S1~S6 중 원하는 컷을 <ScreenShot src=... /> 로 교체한다.
 */
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";

const INK = "#0E1116";
const PAPER = "#FAF9F6";
const GREEN = "#0B7A5B";
const MINT = "#8FD8B0";
const MUTED = "#96A29C";
const LINE = "#2C3230";

const KR =
  '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
const MONO = 'ui-monospace,"SFMono-Regular","JetBrains Mono",Menlo,monospace';

const FPS = 24;
const at = (sec: number) => Math.round(sec * FPS);

const Caps: React.FC<{ label: string; title: React.ReactNode; size?: number }> = ({
  label,
  title,
  size = 112,
}) => (
  <div style={{ position: "absolute", left: 76, top: 520, width: 928 }}>
    <div style={{ fontFamily: KR, color: MUTED, fontSize: 34, fontWeight: 600, marginBottom: 24 }}>
      {label}
    </div>
    <div
      style={{
        fontFamily: KR,
        color: PAPER,
        fontSize: size,
        fontWeight: 800,
        lineHeight: 1.22,
        letterSpacing: "-0.035em",
        whiteSpace: "pre-line",
      }}
    >
      {title}
    </div>
  </div>
);

const Sub: React.FC<{ children: React.ReactNode; top: number; size?: number; color?: string }> = ({
  children,
  top,
  size = 52,
  color = "#D6DEDA",
}) => (
  <div
    style={{
      position: "absolute",
      left: 76,
      top,
      width: 928,
      fontFamily: KR,
      fontSize: size,
      color,
      lineHeight: 1.5,
      whiteSpace: "pre-line",
    }}
  >
    {children}
  </div>
);

const Chrome: React.FC<{ index: number }> = ({ index }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, 30 * FPS], [0, 1080], { extrapolateRight: "clamp" });
  return (
    <>
      <div style={{ position: "absolute", left: 76, top: 96, fontFamily: MONO, fontSize: 34, color: MINT }}>
        AIGET
      </div>
      <div style={{ position: "absolute", right: 76, top: 96, fontFamily: MONO, fontSize: 30, color: MUTED }}>
        {String(index).padStart(2, "0")}/06
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 8, background: "#181C1F" }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: progress, height: 8, background: GREEN }} />
    </>
  );
};

const Rise: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [delay, delay + 10], [26, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const o = interpolate(frame, [delay, delay + 10], [0, 1], { extrapolateRight: "clamp" });
  return <div style={{ opacity: o, transform: `translateY(${y}px)` }}>{children}</div>;
};

const ScreenShot: React.FC<{ src: string; from?: number }> = ({ src, from = 0 }) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 90], [1, 1.06], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Img
        src={staticFile(src)}
        style={{ width: 1000, borderRadius: 28, transform: `scale(${zoom})` }}
      />
    </AbsoluteFill>
  );
};

export const Aiget30s: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: INK }}>
      {/* 1 · 0:00–0:04 */}
      <Sequence from={at(0)} durationInFrames={at(4)}>
        <Chrome index={1} />
        <Rise>
          <Caps label="AIGET · AI 업무 자동화 스튜디오" title={"견적서 대신\n4시간."} />
        </Rise>
        <Rise delay={10}>
          <Sub top={1180}>반복 업무 하나를{"\n"}작동하는 상태까지 끝냅니다.</Sub>
        </Rise>
      </Sequence>

      {/* 2 · 0:04–0:09 */}
      <Sequence from={at(4)} durationInFrames={at(5)}>
        <Chrome index={2} />
        <Caps label="문제" title={"정하는 데 한 달,\n확인에 또 한 달."} size={104} />
        {["견적서", "대기", "결과 확인", "수정 요청", "재견적"].map((s, i) => (
          <Rise key={s} delay={6 + i * 5}>
            <div
              style={{
                position: "absolute",
                left: 76,
                top: 990 + i * 130,
                width: 330,
                height: 92,
                border: `2px solid ${LINE}`,
                borderRadius: 14,
                display: "flex",
                alignItems: "center",
                paddingLeft: 34,
                fontFamily: KR,
                fontSize: 44,
                color: "#CED6D2",
              }}
            >
              {s}
            </div>
          </Rise>
        ))}
      </Sequence>

      {/* 3 · 0:09–0:15 */}
      <Sequence from={at(9)} durationInFrames={at(6)}>
        <Chrome index={3} />
        <Caps label="4시간 세션" title={"240분은 이렇게 씁니다."} size={92} />
        {[
          ["0:00", "목표 화면 1개와 완료 기준을 글로 확정"],
          ["0:30", "화면 공유로 구현 · 20~30분 단위로 반영"],
          ["3:00", "고객 데이터로 1회 실제 실행"],
          ["3:45", "인수인계 3종 · 고객이 직접 실행"],
        ].map(([t, d], i) => (
          <Rise key={t} delay={6 + i * 8}>
            <div style={{ position: "absolute", left: 76, top: 800 + i * 240, width: 928 }}>
              <span style={{ fontFamily: MONO, fontSize: 46, color: GREEN, marginRight: 44 }}>{t}</span>
              <span style={{ fontFamily: KR, fontSize: 46, color: "#E2E8E5" }}>{d}</span>
              <div style={{ height: 2, background: LINE, marginTop: 40 }} />
            </div>
          </Rise>
        ))}
      </Sequence>

      {/* 4 · 0:15–0:21 */}
      <Sequence from={at(15)} durationInFrames={at(6)}>
        <Chrome index={4} />
        <Caps label="남는 것" title={"끝나면\n3종이 남습니다."} />
        {[
          ["01", "접속되는 주소", "고객 계정으로 1회 작동"],
          ["02", "비공개 코드 저장소", "코드를 저희가 쥐고 있지 않습니다"],
          ["03", "「이어서 고치는 법」 1장", "AI에게 물을 프롬프트 3개 포함"],
        ].map(([n, t, d], i) => (
          <Rise key={n} delay={10 + i * 8}>
            <div style={{ position: "absolute", left: 76, top: 1090 + i * 210, width: 928 }}>
              <span style={{ fontFamily: MONO, fontSize: 34, color: GREEN, marginRight: 40 }}>{n}</span>
              <div style={{ fontFamily: KR, fontSize: 49, color: PAPER, marginLeft: 90, marginTop: -46 }}>{t}</div>
              <div style={{ fontFamily: KR, fontSize: 34, color: MUTED, marginLeft: 90, marginTop: 10 }}>{d}</div>
            </div>
          </Rise>
        ))}
      </Sequence>

      {/* 5 · 0:21–0:27 */}
      <Sequence from={at(21)} durationInFrames={at(6)}>
        <Chrome index={5} />
        <Caps label="가격" title={"39만 원"} size={196} />
        <Sub top={790} size={52} color={MINT}>
          VAT 포함 · 4시간 세션
        </Sub>
        <div style={{ position: "absolute", left: 76, top: 900, width: 928, height: 2, background: LINE }} />
        <Sub top={960} size={80} color="#D6DEDA">
          월 33만 원
        </Sub>
        <Sub top={1070} size={42} color={MUTED}>
          운영 점검 리테이너 · VAT 포함
        </Sub>
        <Sub top={1220} size={46}>
          사전 30분 진단은 무료입니다.
        </Sub>
        <Sub top={1290} size={36} color={MUTED}>
          4시간에 안 되는 일이면 세션을 팔지 않습니다.
        </Sub>
      </Sequence>

      {/* 6 · 0:27–0:30 */}
      <Sequence from={at(27)} durationInFrames={at(3)}>
        <Chrome index={6} />
        <Caps label=" " title={"무료 30분\n진단부터."} size={134} />
        <Sub top={1090} size={48}>
          반복 업무 하나를 적어 보내주세요.{"\n"}24시간 안에 회신합니다.
        </Sub>
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 1300,
            width: 580,
            height: 144,
            border: `3px solid ${GREEN}`,
            display: "flex",
            alignItems: "center",
            paddingLeft: 40,
            fontFamily: MONO,
            fontSize: 40,
            color: MINT,
          }}
        >
          aiget0924@gmail.com
        </div>
        <Sub top={1520} size={36} color={MUTED}>
          프로필 링크 → 무료 진단 폼
        </Sub>
      </Sequence>

      {/* 실제 화면을 넣을 자리 — 예: <Sequence from={at(9)} durationInFrames={at(6)}><ScreenShot src="screens/landing.png" /></Sequence> */}
    </AbsoluteFill>
  );
};
