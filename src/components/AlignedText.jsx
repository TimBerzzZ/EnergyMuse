import { Fragment } from "react";

export const inlineLatin = /([A-Za-z0-9]+(?:[ ._/-][A-Za-z0-9]+)*°?)/;

export default function AlignedText({ children, as: Tag = Fragment, ...props }) {
  const content = String(children ?? "").split(inlineLatin).map((part, index) =>
    index % 2 ? <span className="inline-number" key={index}>{part}</span> : part
  );
  return Tag === Fragment ? <>{content}</> : <Tag {...props}>{content}</Tag>;
}
