import { useState, useEffect, useCallback } from "react";
import { favoriteAPI } from "../api";
import type { FileItem } from "@/features/document/types";

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<FileItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFavorites = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await favoriteAPI.getFavoriteDocuments();
      setFavorites(data);
    } catch (err) {
      console.error("Lỗi lấy danh sách yêu thích:", err);
      setError("Không thể tải danh sách tài liệu yêu thích.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  return { favorites, isLoading, error, refresh: fetchFavorites };
};
