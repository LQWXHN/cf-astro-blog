export interface SiteConfig {
	name: string;
	url: string;
	description: string;
	author: string;
	language: string;
	comments: CommentConfig;
}

export interface CommentConfig {
	provider: "giscus";
	repo: string;
	repoId: string;
	category: string;
	categoryId: string;
	// 匿名文章需要通过 specific + 自定义 term 映射，避免暴露真实路径或标题
	mapping: "pathname" | "url" | "title" | "og:title" | "specific";
	strict: boolean;
	reactionsEnabled: boolean;
	inputPosition: "top" | "bottom";
	lang: string;
}

export const siteConfig: SiteConfig = {
	name: "SengokuCola 的主页",
	url: "https://home123.nibutupaopao.top",
	description: "SengokuCola 的主页",
	author: "SengokuCola",
	language: "zh-CN",
	comments: {
		provider: "giscus",
		repo: "LQWXHN/cf-astro-blog",
		repoId: "R_kgDOTAArAg",
		category: "Announcements",
		categoryId: "DIC_kwDOTAArAs4C_hsd",
		mapping: "pathname",
		strict: false,
		reactionsEnabled: true,
		inputPosition: "top",
		lang: "zh-CN",
	},
};

export interface PaginationParams {
	page: number;
	limit: number;
}

export interface PaginatedResponse<T> {
	data: T[];
	total: number;
	page: number;
	limit: number;
	totalPages: number;
}

export type PostStatus = "draft" | "published" | "scheduled";
