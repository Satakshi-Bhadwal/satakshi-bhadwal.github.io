// All the words on the site. Facts come from Satakshi's resume, the public client sites and her public GitHub repos.
export const person = {
  name: "Satakshi Bhadwal", title: "Full Stack Engineer", place: "Mohali, India",
  email: "satakshi.bhadwal.dev@gmail.com",
  linkedin: "https://linkedin.com/in/satakshi-bhadwal", github: "https://github.com/satakshi-bhadwal",
  site: "https://satakshi-bhadwal.github.io/", resume: "assets/Satakshi-Bhadwal-Resume.pdf",
  headline: "I build every layer of the web.",
  intro: "Full stack engineer with 4+ years on production platforms for travel, e-commerce and SaaS clients. I work from the React screen down to the AWS server, and own what I ship.",
  hello: { subject: "A role to discuss", body: "Hi Satakshi,\n\nI would love to connect about a full stack role we have.\n\n" },
};

export const snapshot = [
  ["Now", "Full Stack Engineer at Tech Prastish"], ["Experience", "4+ years, since April 2022"],
  ["Core stack", "Node.js, TypeScript, React, AWS"], ["Based in", "Mohali, India"],
];

// The six layers of the interactive version. `demo` names a widget in assets/demos.js.
export const layers = [
  { id: "interface", name: "Interface", demo: "responsive", title: "It starts on a screen",
    text: "I build interfaces in React, Next.js and TypeScript that hold together on any screen. Squeeze this one and see.",
    done: "Same content, every size. The bird moves on to the edge." },
  { id: "edge", name: "Edge", demo: "image", title: "Photos get lighter at the edge",
    text: "ORYX Photo Tours sells trips with big photographs. I built an AWS Lambda pipeline that cut image sizes by about 70%, served through Cloudflare.",
    done: "Much lighter, and it still looks the same." },
  { id: "api", name: "API", demo: "migrate", title: "Swapping the engine mid-flight",
    text: "I led Rockjumper Birding Tours from legacy PHP to Node.js with zero downtime. Move the services one at a time and watch the traffic.",
    done: "All four moved, and no request was dropped." },
  { id: "ai", name: "AI", demo: "chat", title: "Answers that come from documents",
    text: "I designed a RAG chatbot with the OpenAI API, embeddings and vector storage, so visitors can ask about tours and policies in their own words.",
    done: "It found the right page first, then answered from it." },
  { id: "payments", name: "Payments", demo: "pay", title: "Money only moves once",
    text: "I built Stripe booking for 300+ tours a year: several currencies, deposits and pay later. Payment messages can arrive twice, so the system has to notice.",
    done: "Paid once, even though the message came twice." },
  { id: "delivery", name: "Delivery", demo: "deploy", title: "Then it ships itself",
    text: "I set up AWS EC2, locked it down with IAM and security groups, and automated testing and releases with GitHub Actions.",
    done: "Tested, built and live. Time to fly the answer back." },
];

export const experience = {
  company: "Tech Prastish Software Solutions Pvt. Ltd.", role: "Full Stack Engineer", dates: "Apr 2022 – Present", place: "Mohali, India",
};

export const skills = [
  ["Frontend", "JavaScript (ES6+), TypeScript, React.js, Next.js, HTML5, CSS3, Tailwind CSS, jQuery, responsive design, Web Vitals, accessibility (WCAG)"],
  ["Backend", "Node.js, Express.js, NestJS, PHP, REST APIs, GraphQL, webhooks, microservices, event-driven architecture, Swagger/OpenAPI"],
  ["Databases", "MySQL, PostgreSQL, MongoDB, Redis, query optimization, indexing, schema design, data migration"],
  ["Cloud and DevOps", "AWS (EC2, S3, Lambda, CloudFront, API Gateway, CloudWatch, IAM), Cloudflare CDN, Docker, Nginx, CI/CD, GitHub Actions, Linux"],
  ["Security and payments", "JWT, OAuth2, RBAC, rate limiting, webhook idempotency, Stripe, payment gateways"],
  ["Testing and practices", "Jest, Postman, unit and integration testing, Git, Agile, Scrum, code reviews, system design, WordPress, WooCommerce"],
];
export const education = ["B.Tech, Computer Science", "I.K. Gujral Punjab Technical University, 2022"];

export const work = [
  {
    slug: "rockjumper", name: "Rockjumper Birding Tours", role: "Lead engineer", live: "https://tours.rockjumperbirding.com/tours/guaranteed-tours",
    line: "Moved a global birding-tour platform from PHP to Node.js with zero downtime, then added an AI chatbot and Stripe booking.",
    facts: [["Platform", "300+ scheduled tours a year"], ["Migration", "PHP to Node.js, zero downtime"], ["Booking", "Several currencies, deposits, pay later"]],
    problem: "Rockjumper runs birding tours on every continent. Its platform ran on legacy PHP and needed to be easier to maintain and grow. It also had to stay online while it was being replaced, because guests browse and book from all over the world.",
    did: [
      ["Moved the platform to Node.js", "Led the migration end to end and rebuilt the core REST APIs in Node.js and Express.js, with every existing feature kept."],
      ["Added an AI chatbot", "Designed and shipped a RAG chatbot with the OpenAI API, embeddings and vector storage. It answers questions about tours, destinations and booking policies from the company's own documents."],
      ["Built the booking flow", "Stripe payments with several currencies, deposits and pay later."],
      ["Built a workflow for tour guides", "Assignments, availability and scheduling in one place."],
      ["Automated the emails", "Booking messages, reminders and special offers go out by themselves."],
    ],
    flow: [["Visitor", "Searches and books"], ["Node.js API", "Tours, bookings, guides"], ["Services", "Stripe, OpenAI, email"], ["Database", "One source of truth"]],
    demos: [["migrate", "How a migration avoids downtime"], ["chat", "How the chatbot finds its answer"], ["pay", "Why a payment is never counted twice"]],
    images: [["rock-tours.webp", "Tour listing with filters for destination, price and dates", "Guests filter tours by destination, price and date."], ["rock-tour.webp", "A tour page with departures, spaces left and prices in several currencies", "Each departure shows spaces left and prices in several currencies."], ["rock-calendar.webp", "Tour calendar organised by year and month", "The tour calendar, by year and month."]],
    stack: "Node.js, Express.js, PHP, REST APIs, OpenAI API, embeddings, vector storage, Stripe, webhooks",
  },
  {
    slug: "oryx", name: "ORYX Photo Tours", role: "Full stack and cloud", live: "https://www.oryxphoto.com/photo-tours/",
    line: "Built the image pipeline and cloud setup behind a photography travel site: about 70% smaller images and 40% faster pages for international visitors.",
    facts: [["Image size", "About 70% smaller"], ["Page load", "About 40% faster abroad"], ["Releases", "Automated with GitHub Actions"]],
    problem: "ORYX sells trips to photographers, so the pictures have to look perfect. High-resolution photographs are also heavy, and visitors far from the server waited longest for them.",
    did: [
      ["Built a serverless image pipeline", "When someone uploads a photo to S3, an AWS Lambda function compresses and resizes it. Sizes dropped by about 70% with no visible loss."],
      ["Moved images closer to visitors", "Optimized files are served from S3 through Cloudflare's edge cache. Pages load about 40% faster for international visitors."],
      ["Set up and secured the server", "AWS EC2 for the Node.js backend, with security groups and IAM."],
      ["Automated releases", "GitHub Actions tests and deploys every change."],
    ],
    flow: [["Upload", "Full-size photo to S3"], ["Lambda", "Compress and resize"], ["S3", "Optimized files"], ["Cloudflare", "Served near the visitor"]],
    demos: [["image", "Compress a photo in your browser"], ["deploy", "What happens after a push"]],
    images: [["oryx-tours.webp", "List of photo tours with large wildlife photographs", "Every departure leads with a photograph."], ["oryx-home.webp", "ORYX Photo Tours home page with a full-screen photograph", "The home page opens on a full-screen photograph."]],
    stack: "AWS Lambda, S3, EC2, IAM, Cloudflare CDN, Node.js, GitHub Actions",
  },
  {
    slug: "commerce", name: "E-commerce platforms", role: "Full stack engineer", live: null,
    line: "Custom shops, checkouts and order sync for more than five retail and service brands.",
    facts: [["Clients", "5+ retail and service brands"], ["Orders", "Synced in real time"], ["Checkout", "Custom flows and pricing rules"]],
    problem: "Each shop had rules a standard plugin could not handle: its own checkout, its own pricing, its own staff permissions. Orders and stock also had to match across systems.",
    did: [
      ["Kept orders and stock in sync", "Node.js and Express.js APIs with event-driven webhooks update orders and inventory as they happen."],
      ["Built custom WooCommerce features", "PHP plugins for checkout flows, dynamic pricing and role-based access."],
      ["Connected payments and shipping", "Third-party payment gateways and shipping APIs."],
      ["Moved data between platforms", "Handled migrations when clients changed systems."],
    ],
    flow: [["Shop", "A customer orders"], ["Webhook", "Order event is sent"], ["Node.js API", "Checks and records it"], ["Stock", "Updated everywhere"]],
    demos: [["pay", "Handling the same event twice"]], images: [],
    stack: "Node.js, Express.js, PHP, WooCommerce, WordPress, webhooks, payment and shipping APIs",
    note: "Client names are left out here.",
  },
  {
    slug: "blog-api", name: "Blog API", role: "Personal project", live: null, repo: "https://github.com/satakshi-bhadwal/blog-api",
    line: "A REST API for a blog, with accounts, roles, comments, likes and image uploads.",
    facts: [["Built with", "Node.js, Express, MongoDB"], ["Access", "JWT sign-in and roles"], ["Code", "Public on GitHub"]],
    problem: "Client code stays private, so this is a backend you can read. It covers sign-in, permissions, paging and file uploads, split into routes, controllers, models and middleware.",
    did: [
      ["Accounts and roles", "People sign in with a token. Only an admin can add categories."],
      ["Posts with images", "Writers create posts and upload pictures. Only the author can edit a post."],
      ["Comments and reactions", "Signed-in readers comment, like and dislike."],
      ["Paging", "Posts come back a page at a time, with the total for the frontend."],
    ],
    endpoints: [["POST", "/auth/register", "Create an account"], ["POST", "/auth/login", "Sign in and get a token"], ["GET", "/auth/profile", "The signed-in user"], ["GET", "/posts?page=1&limit=10", "Posts, a page at a time"], ["POST", "/posts", "Create a post with an image"], ["PUT", "/posts/:id", "Edit your own post"], ["POST", "/posts/:id/like", "Like a post"], ["POST", "/comments/:postId", "Add a comment"], ["POST", "/categories", "Add a category, admins only"]],
    flow: [["Request", "With a token"], ["Middleware", "Checks who you are"], ["Controller", "Does the work"], ["MongoDB", "Stores the result"]],
    demos: [], images: [], stack: "Node.js, Express.js, MongoDB, Mongoose, JWT, Multer",
  },
];
