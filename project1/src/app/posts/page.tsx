import { db } from "@/lib/db";
import { revalidatePath } from "next/cache";
import styles from "./posts.module.css";

export const metadata = {
  title: "Neon Posts Feed",
  description: "A premium database feed powered by Next.js, Prisma, and Neon PostgreSQL.",
};

export const dynamic = "force-dynamic";

export default async function PostsPage() {
  // Fetch posts from database
  const posts = await db.post.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  // Server Action to create a new post
  async function createPost(formData: FormData) {
    "use server";

    const title = formData.get("title") as string;
    const content = formData.get("content") as string;

    if (!title || title.trim() === "") return;

    await db.post.create({
      data: {
        title: title.trim(),
        content: content ? content.trim() : null,
      },
    });

    // Revalidate /posts route cache
    revalidatePath("/posts");
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Real-time Feed</h1>
        <p className={styles.subtitle}>
          Persisted directly in Neon Serverless PostgreSQL database
        </p>
      </header>

      <section className={styles.formCard}>
        <h2 className={styles.formTitle}>Share Something</h2>
        <form action={createPost}>
          <div className={styles.formGroup}>
            <label htmlFor="title" className={styles.label}>
              Title
            </label>
            <input
              type="text"
              id="title"
              name="title"
              required
              placeholder="Give your post a title..."
              className={styles.input}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="content" className={styles.label}>
              Content
            </label>
            <textarea
              id="content"
              name="content"
              placeholder="What's on your mind?..."
              className={styles.textarea}
            />
          </div>

          <button type="submit" className={styles.button}>
            Publish Post
          </button>
        </form>
      </section>

      <section className={styles.postsList}>
        {posts.length === 0 ? (
          <div className={styles.emptyState}>
            <p>No posts published yet. Be the first to share something!</p>
          </div>
        ) : (
          posts.map((post) => (
            <article key={post.id} className={styles.postCard}>
              <div className={styles.postHeader}>
                <h3 className={styles.postTitle}>{post.title}</h3>
                <span className={styles.postDate}>
                  {new Date(post.createdAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              {post.content && (
                <p className={styles.postContent}>{post.content}</p>
              )}
            </article>
          ))
        )}
      </section>
    </div>
  );
}
