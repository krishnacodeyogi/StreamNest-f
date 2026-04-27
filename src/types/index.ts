export interface User {
  _id: string;
  name: string;
  username: string;
  email: string;
  avatarUrl: string;
  bannerUrl: string;
  bio: string;
  role: "viewer" | "creator" | "admin";
  subscribersCount: number;
  subscriptionsCount: number;
  totalVideos: number;
  socialLinks: {
    instagram: string;
    twitter: string;
    website: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
}

export interface Video {
  _id: string;
  title: string;
  slug: string;
  description: string;
  creatorId: User;
  categoryId: Category;
  tags: string[];
  thumbnailUrl: string;
  videoUrl: string;
  cloudinaryPublicId: string;
  duration: number;
  viewsCount: number;
  likesCount: number;
  commentsCount: number;
  visibility: "public" | "private" | "unlisted";
  status: "processing" | "published" | "blocked";
  language: string;
  isFeatured: boolean;
  isTrending: boolean;
  allowComments: boolean;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  videoId: string;
  userId: User;
  parentCommentId: string | null;
  text: string;
  likesCount: number;
  status: "active" | "hidden" | "deleted";
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  _id: string;
  subscriberId: string;
  channelId: User;
  createdAt: string;
}

export interface WatchHistoryItem {
  _id: string;
  userId: string;
  videoId: Video;
  watchedSeconds: number;
  completed: boolean;
  lastWatchedAt: string;
}

export interface SavedVideoItem {
  _id: string;
  userId: string;
  videoId: Video;
  type: "watch_later" | "saved";
  createdAt: string;
}

export interface Report {
  _id: string;
  reportedBy: User;
  targetType: "video" | "comment" | "user";
  targetId: string;
  reason: string;
  status: "pending" | "dismissed" | "actioned";
  adminNotes: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}
