import { sql } from "drizzle-orm";
import {
	type AnySQLiteColumn,
	index,
	integer,
	primaryKey,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";

// ─── 文章分类 ────────────────────────────────────────────────────────────────

export const blogCategories = sqliteTable("blog_categories", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	name: text("name").notNull(),
	slug: text("slug").notNull().unique(),
	description: text("description"),
	parentId: integer("parent_id").references(
		(): AnySQLiteColumn => blogCategories.id,
	),
	createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
	updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
});

// ─── 文章标签 ────────────────────────────────────────────────────────────────

export const blogTags = sqliteTable("blog_tags", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	name: text("name").notNull(),
	slug: text("slug").notNull().unique(),
	createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
});

// ─── 文章内容 ────────────────────────────────────────────────────────────────

export const blogPosts = sqliteTable(
	"blog_posts",
	{
		id: integer("id").primaryKey({ autoIncrement: true }),
		title: text("title").notNull(),
		slug: text("slug").notNull().unique(),
		content: text("content").notNull(),
		excerpt: text("excerpt"),
		status: text("status").notNull().default("draft"),
		publishAt: text("publish_at"),
		publishedAt: text("published_at"),
		publishedDatePrecision: text("published_date_precision")
			.notNull()
			.default("day"),
		featuredImageKey: text("featured_image_key"),
		featuredImageAlt: text("featured_image_alt"),
		backgroundMode: text("background_mode").notNull().default("global"),
		backgroundImageKey: text("background_image_key"),
		backgroundOpacity: integer("background_opacity").notNull().default(72),
		backgroundBlur: integer("background_blur").notNull().default(24),
		backgroundScale: integer("background_scale").notNull().default(112),
		backgroundPositionX: integer("background_position_x").notNull().default(50),
		backgroundPositionY: integer("background_position_y").notNull().default(50),
		isPinned: integer("is_pinned", { mode: "boolean" })
			.notNull()
			.default(false),
		pinnedOrder: integer("pinned_order").notNull().default(100),
		isUnlisted: integer("is_unlisted", { mode: "boolean" })
			.notNull()
			.default(false),
		unlistedCommentKey: text("unlisted_comment_key"),
		metaTitle: text("meta_title"),
		metaDescription: text("meta_description"),
		metaKeywords: text("meta_keywords"),
		canonicalUrl: text("canonical_url"),
		categoryId: integer("category_id").references(() => blogCategories.id),
		authorName: text("author_name").default("Admin"),
		viewCount: integer("view_count").default(0),
		createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
		updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
	},
	(table) => [
		index("posts_slug_idx").on(table.slug),
		index("posts_status_publish_idx").on(table.status, table.publishAt),
		index("posts_unlisted_status_idx").on(
			table.isUnlisted,
			table.status,
			table.publishAt,
		),
		index("posts_pinned_order_idx").on(
			table.isPinned,
			table.pinnedOrder,
			table.publishedAt,
		),
	],
);

// ─── 文章标签关联 ────────────────────────────────────────────────────────────

export const blogPostTags = sqliteTable(
	"blog_post_tags",
	{
		postId: integer("post_id")
			.notNull()
			.references(() => blogPosts.id, { onDelete: "cascade" }),
		tagId: integer("tag_id")
			.notNull()
			.references(() => blogTags.id, { onDelete: "cascade" }),
	},
	(table) => [primaryKey({ columns: [table.postId, table.tagId] })],
);

// ─── 友链申请与展示 ───────────────────────────────────────────────────────────

export const friendLinks = sqliteTable(
	"friend_links",
	{
		id: integer("id").primaryKey({ autoIncrement: true }),
		name: text("name").notNull(),
		siteUrl: text("site_url").notNull().unique(),
		avatarUrl: text("avatar_url"),
		description: text("description").notNull(),
		contact: text("contact").notNull(),
		note: text("note"),
		status: text("status").notNull().default("pending"),
		reviewNote: text("review_note"),
		reviewedAt: text("reviewed_at"),
		createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
		updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
	},
	(table) => [index("friend_links_status_idx").on(table.status)],
);

// ─── Webmention 提及与审核 ──────────────────────────────────────────────────

export const webMentions = sqliteTable(
	"web_mentions",
	{
		id: integer("id").primaryKey({ autoIncrement: true }),
		sourceUrl: text("source_url").notNull(),
		targetUrl: text("target_url").notNull(),
		sourceTitle: text("source_title"),
		sourceExcerpt: text("source_excerpt"),
		sourceAuthor: text("source_author"),
		sourcePublishedAt: text("source_published_at"),
		status: text("status").notNull().default("pending"),
		reviewNote: text("review_note"),
		reviewedAt: text("reviewed_at"),
		lastCheckedAt: text("last_checked_at"),
		createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
		updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
	},
	(table) => [
		index("web_mentions_status_idx").on(table.status, table.createdAt),
		uniqueIndex("web_mentions_source_target_unique").on(
			table.sourceUrl,
			table.targetUrl,
		),
	],
);

// ─── 🆕 工具分类 ────────────────────────────────────────────────────────────

export const toolCategories = sqliteTable(
	"tool_categories",
	{
		id: integer("id").primaryKey({ autoIncrement: true }),
		name: text("name").notNull().unique(),
		sortOrder: integer("sort_order").default(0),
		createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
		updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
	},
	(table) => [
		index("tool_categories_name_idx").on(table.name),
		index("tool_categories_sort_idx").on(table.sortOrder),
	],
);

// ─── 🆕 工具条目 ────────────────────────────────────────────────────────────

export const toolItems = sqliteTable(
	"tool_items",
	{
		id: integer("id").primaryKey({ autoIncrement: true }),
		categoryId: integer("category_id")
			.notNull()
			.references(() => toolCategories.id, { onDelete: "cascade" }),
		name: text("name").notNull(),
		description: text("description"),
		url: text("url").notNull(),
		icon: text("icon"),
		sortOrder: integer("sort_order").default(0),
		createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
		updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
	},
	(table) => [
		index("tool_items_category_idx").on(table.categoryId),
		index("tool_items_name_idx").on(table.name),
		index("tool_items_sort_idx").on(table.sortOrder),
	],
);

// ===== 便签表 =====
export const notes = sqliteTable(
  "notes",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    content: text("content").notNull(),
    // 随机位置：left 百分比, top 百分比
    positionLeft: integer("position_left").notNull().default(10),
    positionTop: integer("position_top").notNull().default(10),
    // 随机旋转角度 (-15deg ~ 15deg)
    rotation: integer("rotation").notNull().default(0),
    // 随机颜色主题
    colorTheme: text("color_theme").notNull().default("yellow"),
    // 是否置顶（被点击后置顶）
    isPinned: integer("is_pinned", { mode: "boolean" }).default(false),
    // 访客IP（用于展示）
    visitorIp: text("visitor_ip"),
    // 状态：pending（待审核）, approved（已通过）, rejected（已拒绝）
    status: text("status").notNull().default("pending"),
    createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
    updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
  },
  (table) => [
    index("notes_status_idx").on(table.status),
    index("notes_created_idx").on(table.createdAt),
  ],
);

// ===== 类型导出 =====
export type Note = typeof notes.$inferSelect;
export type NewNote = typeof notes.$inferInsert;

// ─── 站点外观设置 ────────────────────────────────────────────────────────────

export const siteAppearanceSettings = sqliteTable("site_appearance_settings", {
	id: integer("id").primaryKey(),
	backgroundImageKey: text("background_image_key"),
	backgroundOpacity: integer("background_opacity").notNull().default(72),
	backgroundBlur: integer("background_blur").notNull().default(24),
	backgroundScale: integer("background_scale").notNull().default(112),
	backgroundPositionX: integer("background_position_x").notNull().default(50),
	backgroundPositionY: integer("background_position_y").notNull().default(50),
	heroCardOpacity: integer("hero_card_opacity").notNull().default(14),
	heroCardBlur: integer("hero_card_blur").notNull().default(18),
	postCardOpacity: integer("post_card_opacity").notNull().default(14),
	postCardBlur: integer("post_card_blur").notNull().default(18),
	articlePanelOpacity: integer("article_panel_opacity").notNull().default(14),
	articlePanelBlur: integer("article_panel_blur").notNull().default(18),
	headerSubtitle: text("header_subtitle")
		.notNull()
		.default("流畅、克制、持续更新的技术写作"),
	navLink1Label: text("nav_link_1_label").notNull().default("首页"),
	navLink1Href: text("nav_link_1_href").notNull().default("/"),
	navLink2Label: text("nav_link_2_label").notNull().default("归档"),
	navLink2Href: text("nav_link_2_href").notNull().default("/blog"),
	navLink3Label: text("nav_link_3_label").notNull().default("搜索"),
	navLink3Href: text("nav_link_3_href").notNull().default("/search"),
	navLinksJson: text("nav_links_json"),
	heroKicker: text("hero_kicker").notNull().default("云端记录"),
	heroTitle: text("hero_title")
		.notNull()
		.default("把工程判断写清楚，把技术细节写漂亮。"),
	heroIntro: text("hero_intro")
		.notNull()
		.default(
			"这里记录 Cloudflare、前端工程、调试过程和系统设计里那些值得反复回看的瞬间。界面会继续打磨，但内容先要足够清晰、足够耐读。",
		),
	heroMainImagePath: text("hero_main_image_path"),
	heroPrimaryLabel: text("hero_primary_label").notNull().default("进入归档"),
	heroPrimaryHref: text("hero_primary_href").notNull().default("/blog"),
	heroSecondaryLabel: text("hero_secondary_label")
		.notNull()
		.default("站内搜索"),
	heroSecondaryHref: text("hero_secondary_href").notNull().default("/search"),
	heroActionsJson: text("hero_actions_json"),
	heroSignalLabel: text("hero_signal_label").notNull().default("Scene Depth"),
	heroSignalHeading: text("hero_signal_heading")
		.notNull()
		.default("首页会跟着你的视线轻轻转一下"),
	heroSignalCopy: text("hero_signal_copy")
		.notNull()
		.default(
			"不是把页面做得很吵，而是只让首屏层次、信息胶囊和按钮反馈更有呼吸感。",
		),
	heroSignalImagePath: text("hero_signal_image_path"),
	heroSignalChip1: text("hero_signal_chip_1").notNull().default("Mouse Sync"),
	heroSignalChip2: text("hero_signal_chip_2").notNull().default("Soft Orbit"),
	heroSignalChip3: text("hero_signal_chip_3").notNull().default("Card Lift"),
	articleSidebarAvatarPath: text("article_sidebar_avatar_path"),
	articleSidebarName: text("article_sidebar_name")
		.notNull()
		.default("Eric-Terminal"),
	articleSidebarBio: text("article_sidebar_bio")
		.notNull()
		.default("在比特海里未雨绸缪，身后养着一只叫晖的狐狸。"),
	articleSidebarBadge: text("article_sidebar_badge")
		.notNull()
		.default("文章作者"),
	friendApplyNotice: text("friend_apply_notice").notNull().default(""),
	aiInternalEnabled: integer("ai_internal_enabled", { mode: "boolean" })
		.notNull()
		.default(false),
	aiInternalBaseUrl: text("ai_internal_base_url")
		.notNull()
		.default("https://api.openai.com/v1"),
	aiInternalApiKey: text("ai_internal_api_key").notNull().default(""),
	aiInternalModel: text("ai_internal_model").notNull().default("gpt-4o-mini"),
	aiPublicEnabled: integer("ai_public_enabled", { mode: "boolean" })
		.notNull()
		.default(false),
	aiPublicBaseUrl: text("ai_public_base_url")
		.notNull()
		.default("https://api.openai.com/v1"),
	aiPublicApiKey: text("ai_public_api_key").notNull().default(""),
	aiPublicModel: text("ai_public_model").notNull().default("gpt-4o-mini"),
	mcpEnabled: integer("mcp_enabled", { mode: "boolean" })
		.notNull()
		.default(true),
	primaryDomain: text("primary_domain").notNull().default(""),
	updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
});

// ─── 统计会话 ────────────────────────────────────────────────────────────────

export const analyticsSessions = sqliteTable("analytics_sessions", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	sessionId: text("session_id").notNull().unique(),
	ipAddress: text("ip_address"),
	ipHash: text("ip_hash"),
	country: text("country"),
	region: text("region"),
	city: text("city"),
	userAgent: text("user_agent"),
	browser: text("browser"),
	os: text("os"),
	deviceType: text("device_type"),
	referrer: text("referrer"),
	utmSource: text("utm_source"),
	utmMedium: text("utm_medium"),
	utmCampaign: text("utm_campaign"),
	landingPage: text("landing_page"),
	startedAt: text("started_at").notNull().default(sql`(datetime('now'))`),
	lastSeenAt: text("last_seen_at").notNull().default(sql`(datetime('now'))`),
});

// ─── 统计事件 ────────────────────────────────────────────────────────────────

export const analyticsEvents = sqliteTable("analytics_events", {
	id: integer("id").primaryKey({ autoIncrement: true }),
	sessionId: text("session_id").notNull(),
	eventType: text("event_type").notNull(),
	eventName: text("event_name"),
	pageUrl: text("page_url"),
	pageTitle: text("page_title"),
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	eventData: text("event_data"),
	scrollDepth: integer("scroll_depth"),
	timeOnPageSeconds: integer("time_on_page_seconds"),
	timestamp: text("timestamp").notNull().default(sql`(datetime('now'))`),
});

// ─── MCP 审计日志 ─────────────────────────────────────────────────────────────

export const mcpAuditLogs = sqliteTable(
	"mcp_audit_logs",
	{
		id: integer("id").primaryKey({ autoIncrement: true }),
		ipAddress: text("ip_address"),
		requestMethod: text("request_method").notNull(),
		requestPath: text("request_path").notNull(),
		sessionId: text("session_id"),
		authState: text("auth_state").notNull(),
		responseStatus: integer("response_status").notNull(),
		outcome: text("outcome").notNull(),
		mcpMethod: text("mcp_method"),
		toolName: text("tool_name"),
		requestId: text("request_id"),
		detail: text("detail"),
		userAgent: text("user_agent"),
		timestamp: text("timestamp").notNull().default(sql`(datetime('now'))`),
	},
	(table) => [
		index("mcp_audit_logs_timestamp_idx").on(table.timestamp),
		index("mcp_audit_logs_status_idx").on(
			table.responseStatus,
			table.timestamp,
		),
		index("mcp_audit_logs_tool_idx").on(table.toolName, table.timestamp),
		index("mcp_audit_logs_ip_idx").on(table.ipAddress, table.timestamp),
	],
);

// ─── 登录尝试记录 ────────────────────────────────────────────────────────────

export const loginAttempts = sqliteTable("login_attempts", {
	ipAddress: text("ip_address").primaryKey(),
	attempts: integer("attempts").notNull().default(0),
	lockedUntil: text("locked_until"),
	lastAttempt: text("last_attempt"),
});

// ─── 🆕 类型导出 ────────────────────────────────────────────────────────────

export type ToolCategory = typeof toolCategories.$inferSelect;
export type NewToolCategory = typeof toolCategories.$inferInsert;

export type ToolItem = typeof toolItems.$inferSelect;
export type NewToolItem = typeof toolItems.$inferInsert;

// ─── 类型导出（原有） ────────────────────────────────────────────────────────

export type BlogCategory = typeof blogCategories.$inferSelect;
export type NewBlogCategory = typeof blogCategories.$inferInsert;

export type BlogTag = typeof blogTags.$inferSelect;
export type NewBlogTag = typeof blogTags.$inferInsert;

export type BlogPost = typeof blogPosts.$inferSelect;
export type NewBlogPost = typeof blogPosts.$inferInsert;

export type FriendLink = typeof friendLinks.$inferSelect;
export type NewFriendLink = typeof friendLinks.$inferInsert;

export type WebMention = typeof webMentions.$inferSelect;
export type NewWebMention = typeof webMentions.$inferInsert;

export type SiteAppearanceSetting = typeof siteAppearanceSettings.$inferSelect;
export type NewSiteAppearanceSetting =
	typeof siteAppearanceSettings.$inferInsert;

export type AnalyticsSession = typeof analyticsSessions.$inferSelect;
export type NewAnalyticsSession = typeof analyticsSessions.$inferInsert;

export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type NewAnalyticsEvent = typeof analyticsEvents.$inferInsert;

export type McpAuditLog = typeof mcpAuditLogs.$inferSelect;
export type NewMcpAuditLog = typeof mcpAuditLogs.$inferInsert;

export type LoginAttempt = typeof loginAttempts.$inferSelect;

// ===== 仪表盘链接表 ─────────────────────────────────────────────────────────────

export const dashboardLinks = sqliteTable(
  "dashboard_links",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    icon: text("icon"),
    url: text("url").notNull(),
    sortOrder: integer("sort_order").default(0),
	tag: text("tag").default("链接"),      // 标签文字
    tagColor: text("tag_color").default("#0a84ff"), // 标签颜色（十六进制）
    createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
    updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
  },
  (table) => [
    index("dashboard_links_sort_idx").on(table.sortOrder),
  ],
);

export type DashboardLink = typeof dashboardLinks.$inferSelect;
export type NewDashboardLink = typeof dashboardLinks.$inferInsert;

// ===== 仪表盘卡片定义表 =====
export const dashboardCards = sqliteTable(
  "dashboard_cards",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    cardKey: text("card_key").notNull().unique(),
    title: text("title").notNull(),
    icon: text("icon"),
    type: text("type").notNull().default("custom"), // system / custom
    contentTemplate: text("content_template"),
    sizePreset: text("size_preset").notNull().default("small"), // small / medium / large / xlarge / custom
    width: integer("width").default(1),
    height: integer("height").default(1),
    apiProviderId: integer("api_provider_id"),
    apiEndpoint: text("api_endpoint"),
    apiKey: text("api_key"),
    refreshInterval: integer("refresh_interval").default(0),
    sortOrder: integer("sort_order").default(0),
    isEnabled: integer("is_enabled", { mode: "boolean" }).default(true),
    createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
    updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
  },
  (table) => [
    index("dashboard_cards_key_idx").on(table.cardKey),
    index("dashboard_cards_type_idx").on(table.type),
  ],
);

// ===== API提供商表 =====
export const apiProviders = sqliteTable(
  "api_providers",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull().unique(),
    baseUrl: text("base_url").notNull(),
    apiKey: text("api_key"),
    authType: text("auth_type").notNull().default("bearer"),
    headerName: text("header_name").default("Authorization"),
    createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
    updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
  },
  (table) => [
    index("api_providers_name_idx").on(table.name),
  ],
);

// ===== 仪表盘布局表 =====
export const dashboardLayouts = sqliteTable(
  "dashboard_layouts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    name: text("name").notNull(),
    layoutData: text("layout_data").notNull(),
    isDefault: integer("is_default", { mode: "boolean" }).default(false),
    createdAt: text("created_at").notNull().default(sql`(datetime('now'))`),
    updatedAt: text("updated_at").notNull().default(sql`(datetime('now'))`),
  },
  (table) => [
    index("dashboard_layouts_default_idx").on(table.isDefault),
  ],
);

export type DashboardCard = typeof dashboardCards.$inferSelect;
export type NewDashboardCard = typeof dashboardCards.$inferInsert;
export type ApiProvider = typeof apiProviders.$inferSelect;
export type NewApiProvider = typeof apiProviders.$inferInsert;
export type DashboardLayout = typeof dashboardLayouts.$inferSelect;
export type NewDashboardLayout = typeof dashboardLayouts.$inferInsert;