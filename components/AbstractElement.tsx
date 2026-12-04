import Image from "next/image";

const ELEMENT_WIDTH = 1440;
const ELEMENT_HEIGHT = 1399;
const FIELD_WIDTH = 2225;
const FIELD_HEIGHT = 1484;

export function AbstractElement() {
  return (
    <div className="abstract-stage" aria-hidden>
      <div className="abstract-element">
        <Image
          src="/abstract-field.webp"
          alt=""
          width={FIELD_WIDTH}
          height={FIELD_HEIGHT}
          unoptimized
          loading="eager"
          fetchPriority="high"
          draggable={false}
          className="abstract-field"
        />
        <Image
          src="/abstract-element.webp"
          alt=""
          width={ELEMENT_WIDTH}
          height={ELEMENT_HEIGHT}
          priority
          unoptimized
          draggable={false}
          className="abstract-element__image"
        />
      </div>
    </div>
  );
}
