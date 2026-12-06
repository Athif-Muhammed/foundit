"use client";

import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { reportAction } from "@/app/actions";
import { Trash2, Image as ImageIcon } from "lucide-react";

interface ReportImage {
  id: string;
  preview: string;
  file: File;
}

interface ReportFormProps {
  type: "lost" | "found";
  communities: { id: string; name: string }[];
  reporterId: string;
}

const CATEGORIES = [
  "Electronics",
  "Accessories",
  "Bags",
  "Keys",
  "Clothing",
  "Books",
  "ID & Documents",
  "Other",
];

export function ReportForm({ type, communities, reporterId }: ReportFormProps) {
  const [loading, startTransition] = useTransition();
  const uploadedPaths = useRef(new Set<string>());
  const [images, setImages] = useState<ReportImage[]>([]);
  const [formData, setFormData] = useState<Record<string, string>>({
    title: "",
    category: "",
    description: "",
    colour: "",
    brand: "",
    approximate_location: "",
    community: communities[0]?.id ?? "",
    date: "",
    time: "",
    safe_handover_location: "",
    private_details: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const MAX_IMAGES = 5;
  const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
  const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

  const clearError = (key: string) => {
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newImages: ReportImage[] = [];
    const validationErrors: Record<string, string> = { ...errors };

    for (const file of files) {
      if (!ACCEPTED_TYPES.includes(file.type)) {
        validationErrors.images = `${file.name} is not a supported image type (JPEG, PNG, WebP).`;
        continue;
      }
      if (file.size > MAX_IMAGE_SIZE) {
        validationErrors.images = `${file.name} is too large. Maximum size is 5MB.`;
        continue;
      }
      if (images.length + newImages.length >= MAX_IMAGES) {
        validationErrors.images = `Maximum ${MAX_IMAGES} images allowed.`;
        break;
      }
      newImages.push({
        id: crypto.randomUUID(),
        preview: URL.createObjectURL(file),
        file,
      });
    }

    setErrors(validationErrors);
    setImages((prev) => [...prev, ...newImages]);
    e.target.value = "";
  };

  const removeImage = (id: string) => {
    const image = images.find((entry) => entry.id === id);
    if (image) URL.revokeObjectURL(image.preview);
    setImages((prev) => prev.filter((img) => img.id !== id));
    clearError("images");
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) newErrors.title = "Item title is required.";
    if (!formData.category) newErrors.category = "Please select a category.";
    if (!formData.description.trim()) newErrors.description = "Description is required.";
    if (!formData.colour.trim()) newErrors.colour = "Colour is required.";
    if (!formData.approximate_location.trim()) {
      newErrors.approximate_location = "Approximate location is required.";
    }
    if (!formData.community) newErrors.community = "Select a community.";
    if (!formData.date) newErrors.date = "Date is required.";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    const payload = new FormData();
    const { community, date, time, ...fields } = formData;
    for (const [key, value] of Object.entries(fields)) payload.set(key, value.trim());
    payload.set('type', type);
    payload.set('community_id', community);
    payload.set('date_lost_or_found', date);
    if (time) payload.set('approximate_time', time);
    startTransition(async () => {
      if (images.length) {
        const { createBrowserClient } = await import('@supabase/ssr');
        const client = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
        const bucket = client.storage.from('item-images');
        for (const { id, file } of images) {
          const path = `${reporterId}/${id}`;
          if (!uploadedPaths.current.has(path)) {
            const { error } = await bucket.upload(path, file, { contentType: file.type });
            if (error) {
              setErrors({ submit: 'An image could not be uploaded. Remove it or try again.' });
              return;
            }
            uploadedPaths.current.add(path);
          }
          payload.append('upload', path);
        }
      }
      const result = await reportAction(payload);
      if (result?.error) setErrors({ submit: result.error });
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 gap-6">
        <div className="space-y-2">
          <Label htmlFor="title">Item title</Label>
          <Input
            id="title"
            placeholder="e.g. Black leather wallet"
            value={formData.title}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, title: e.target.value }));
              clearError("title");
            }}
          />
          {errors.title && <p className="text-sm text-destructive">{errors.title}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            <Select
              value={formData.category}
              onValueChange={(value: string) => {
                setFormData((prev) => ({ ...prev, category: value }));
                clearError("category");
              }}
            >
              <SelectTrigger id="category">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="colour">Colour</Label>
            <Input
              id="colour"
              placeholder="e.g. Black, Blue, Red"
              value={formData.colour}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, colour: e.target.value }));
                clearError("colour");
              }}
            />
            {errors.colour && <p className="text-sm text-destructive">{errors.colour}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="brand">Brand (optional)</Label>
            <Input
              id="brand"
              placeholder="e.g. Apple, Nike, Samsung"
              value={formData.brand}
              onChange={(e) => setFormData((prev) => ({ ...prev, brand: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="community">Community</Label>
            <Select
              value={formData.community}
              onValueChange={(value: string) =>
                setFormData((prev) => ({ ...prev, community: value }))}
            >
              <SelectTrigger id="community">
                <SelectValue placeholder="Select a community" />
              </SelectTrigger>
              <SelectContent>
                {communities.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            placeholder="Describe the item, any distinguishing marks, and where it was lost or found."
            value={formData.description}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, description: e.target.value }));
              clearError("description");
            }}
            rows={4}
          />
          {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
          <p className="text-xs text-secondary-foreground mt-1">
            Public description. Do not include serial numbers, ID numbers, or personal contact details.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="approximate_location">Approximate location</Label>
          <Input
            id="approximate_location"
            placeholder="e.g. Library, 2nd floor"
            value={formData.approximate_location}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, approximate_location: e.target.value }));
              clearError("approximate_location");
            }}
          />
          {errors.approximate_location && (
            <p className="text-sm text-destructive">{errors.approximate_location}</p>
          )}
          <p className="text-xs text-secondary-foreground mt-1">
            Use approximate location only. Do not share exact residential addresses.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={formData.date}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, date: e.target.value }));
                clearError("date");
              }}
            />
            {errors.date && <p className="text-sm text-destructive">{errors.date}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="time">Approximate time (optional)</Label>
            <Input
              id="time"
              type="time"
              value={formData.time}
              onChange={(e) => setFormData((prev) => ({ ...prev, time: e.target.value }))}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Images (optional)</Label>
          <div className="flex flex-wrap gap-3">
            {images.map((img) => (
              <div key={img.id} className="relative">
                <picture><img src={img.preview} alt="" className="h-24 w-24 object-cover rounded-lg border border-border" /></picture>
                <button
                  type="button"
                  onClick={() => removeImage(img.id)}
                  className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full hover:bg-destructive/90 transition-colors"
                  aria-label="Remove image"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
            {images.length < MAX_IMAGES && (
              <label className="flex h-24 w-24 flex-col items-center justify-center rounded-lg border-2 border-dashed border-border cursor-pointer hover:bg-muted/50 transition-colors">
                <ImageIcon className="h-6 w-6 text-secondary-foreground" />
                <span className="text-xs text-secondary-foreground mt-1">Add image</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="sr-only"
                  onChange={handleImageChange}
                />
              </label>
            )}
            {errors.images && <p className="text-sm text-destructive mt-2">{errors.images}</p>}
          </div>
          <p className="text-xs text-secondary-foreground mt-1">
            Up to {MAX_IMAGES} images (max 5MB each). JPEG, PNG, WebP.
          </p>
        </div>

        {type === "found" && (
          <div className="space-y-2">
            <Label htmlFor="safe_handover_location">Safe handover location</Label>
            <Input
              id="safe_handover_location"
              placeholder="e.g. Security desk, Building A"
              value={formData.safe_handover_location}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, safe_handover_location: e.target.value }))}
            />
            <p className="text-xs text-secondary-foreground mt-1">
              Public location where finder and owner can meet safely.
            </p>
          </div>
        )}

        <div className="space-y-2 border-t border-border pt-6">
          <Label htmlFor="private_details">Private identifying information</Label>
          <Textarea
            id="private_details"
            placeholder="Serial number, unique markings, or other details only the owner would know."
            value={formData.private_details}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, private_details: e.target.value }))}
            rows={3}
          />
          <p className="text-xs text-secondary-foreground mt-1">
            Private. Visible only to you, item reporters, and moderators. Not shown publicly.
          </p>
        </div>
      </div>

      {(errors.submit || errors.community) && <p role="alert" className="text-sm text-destructive">{errors.submit || errors.community}</p>}
      <Button type="submit" className="w-full py-3" disabled={loading}>
        {loading ? "Submitting..." : `Report ${type} item`}
      </Button>
    </form>
  );
}
