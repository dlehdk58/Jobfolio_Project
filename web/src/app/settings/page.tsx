import View from "./view";

// 데이터가 브라우저(localStorage)에만 있어 화면은 클라이언트에서 그려진다.
export const instant = false;

export default function Page() {
  return <View />;
}
