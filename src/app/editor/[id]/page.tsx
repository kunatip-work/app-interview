"use client";

import { useState, useRef, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useGlobalContext } from "@/contexts";
import dynamic from "next/dynamic";
import "react-quill/dist/quill.snow.css";

const ReactQuill = dynamic(() => import("react-quill"), { ssr: false }) as any;

export default function EditorPage() {
  const { id } = useParams();
  const router = useRouter();
  const { contentList, setContentList } = useGlobalContext();
  console.log(contentList);
  const target = contentList.find((c) => c.id === id);

  const [content, setContent] = useState(target?.content || "");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [altText, setAltText] = useState("");
  const [savedImage, setSavedImage] = useState<{
    src: string;
    alt: string;
  } | null>(target?.image as { src: string; alt: string } | null);

  const saveTimeout = useRef<NodeJS.Timeout | null>(null);
  const quillRef = useRef<any>(null);

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ["bold", "italic"],
      ["link", "blockquote", "code-block"],
      [{ list: "ordered" }, { list: "bullet" }],
    ],
  };

  const formats = [
    "header",
    "bold",
    "italic",
    "link",
    "blockquote",
    "code-block",
    "list",
    "bullet",
  ];

  // autosave
  useEffect(() => {
    if (!content) return;
    setStatus("saving");
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => {
      setStatus("saved");
    }, 5000);
  }, [content]);

  // upload image
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const src = reader.result as string;
      setImagePreview(src);

      // ✅ ตั้งค่า savedImage ทันที (alt ยังว่าง รอ user กรอก)
      setSavedImage({ src, alt: "" });
    };
    reader.readAsDataURL(file);
  };

  // insert image → editor
  const insertImage = () => {
    if (!imagePreview || !altText) {
      alert("กรุณากรอก alt text ก่อนแทรกรูป");
      return;
    }
    const quill = quillRef.current?.getEditor();
    if (quill) {
      const range = quill.getSelection(true);
      quill.clipboard.dangerouslyPasteHTML(
        range.index,
        `<img src="${imagePreview}" alt="${altText}" style="max-width:400px"/>`
      );
    }

    // ✅ update savedImage พร้อม alt ที่ user กรอก
    setSavedImage({ src: imagePreview, alt: altText });

    setImagePreview(null);
    setAltText("");
  };

  // save content + image
  // save content + image เดียว
  const handleSave = () => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(content, "text/html");
    const imgs = doc.querySelectorAll("img");

    let imageObj: { src: string; alt: string } | null = null;
    let missingAlt = false;

    if (imgs.length > 0) {
      const firstImg = imgs[0];
      const src = firstImg.getAttribute("src") || "";
      const alt = firstImg.getAttribute("alt") || "";
      if (!alt.trim()) missingAlt = true;
      imageObj = { src, alt };
    }

    if (missingAlt) {
      alert("รูปทั้งหมดต้องมี alt text ก่อนบันทึก");
      return;
    }

    const plainText = content.replace(/<[^>]+>/g, "").trim();

    setContentList((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              title: plainText.slice(0, 30) || "Untitled",
              content,
              image: savedImage
                ? { src: savedImage.src, alt: savedImage.alt }
                : null, //, // ✅ ถ้ามีรูปจะเป็น object, ถ้าไม่มีก็ null
              status: "published",
              updatedAt: new Date().toISOString().split("T")[0],
            }
          : c
      )
    );

    alert("บันทึกแล้ว");
    router.push("/");
  };

  const handleDelete = () => {
    if (confirm("ลบเนื้อหานี้?")) {
      setContentList((prev) => prev.filter((c) => c.id !== id));
      alert("ลบเรียบร้อย");
      router.push("/");
    }
  };

  if (!target) return <div className="p-6">ไม่พบเนื้อหา</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between mb-4">
        <h1 className="text-2xl font-bold">Editor</h1>
        <span className="text-sm text-gray-500">
          {status === "saving"
            ? "Saving..."
            : status === "saved"
            ? "Saved"
            : ""}
        </span>
      </div>

      <ReactQuill
        ref={quillRef}
        value={content}
        onChange={setContent}
        modules={modules}
        formats={formats}
        theme="snow"
        placeholder="เขียนเนื้อหา..."
      />

      {/* Upload */}
      <div className="mt-6 border p-4 rounded-md bg-gray-50">
        <h2 className="font-semibold mb-2">เพิ่มรูป</h2>
        <input type="file" accept="image/*" onChange={handleImageUpload} />
        {savedImage?.src && (
          <div className="mt-3">
            <img
              src={savedImage?.src}
              alt="preview"
              className="w-40 border mb-2"
            />
            <input
              type="text"
              placeholder="alt text"
              className="border rounded-md px-2 py-1 text-sm w-full mb-2"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
            />
            <button
              onClick={insertImage}
              className="px-3 py-1 bg-green-600 text-white rounded-md text-sm"
            >
              แทรกรูป
            </button>
          </div>
        )}
      </div>

      {/* Action */}
      <div className="flex gap-3 mt-6">
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm"
        >
          Save
        </button>
        <button
          onClick={handleDelete}
          className="px-4 py-2 bg-red-600 text-white rounded-md text-sm"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
