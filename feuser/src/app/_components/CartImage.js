"use client";
import { useState, useEffect } from "react";
import config, { formatImageUrl } from "@/utils/config";

export default function CartImage({ item, className, alt }) {
  const [imgSrc, setImgSrc] = useState(formatImageUrl(item.image));

  useEffect(() => {
    // If the image was stripped (empty or fallback string) to save localStorage space, fetch it
    if (!item.image) {
      fetch(`${config.API_BASE_URL}/Products/${item.id}`)
        .then(res => res.json())
        .then(data => {
          if (data && data.image) {
            setImgSrc(formatImageUrl(data.image));
          }
        })
        .catch(err => console.error("Error fetching cart product image:", err));
    } else {
      setImgSrc(formatImageUrl(item.image));
    }
  }, [item.id, item.image]);

  return <img src={imgSrc} alt={alt || item.name} className={className} />;
}
