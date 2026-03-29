"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    // Create a demo user
    const hashedPassword = await bcryptjs_1.default.hash('password123', 10);
    const user = await prisma.user.upsert({
        where: { email: 'demo@example.com' },
        update: {},
        create: {
            email: 'demo@example.com',
            password: hashedPassword,
            name: 'Demo User',
            role: 'ADMIN',
        },
    });
    console.log('Created user:', user.email);
    // Create a sample project
    const project = await prisma.project.create({
        data: {
            name: 'Project Dash Development',
            description: 'Building the project tracker dashboard',
            ownerId: user.id,
            status: 'ACTIVE',
        },
    });
    console.log('Created project:', project.name);
    // Create sample tasks
    const tasks = await prisma.task.createMany({
        data: [
            {
                title: 'Set up project structure',
                description: 'Initialize React + Node project with TypeScript',
                status: 'DONE',
                priority: 'HIGH',
                projectId: project.id,
                assigneeId: user.id,
            },
            {
                title: 'Design database schema',
                description: 'Define Prisma schema for users, projects, tasks, comments',
                status: 'DONE',
                priority: 'HIGH',
                projectId: project.id,
                assigneeId: user.id,
            },
            {
                title: 'Implement authentication',
                description: 'JWT login, register, refresh token flow',
                status: 'IN_PROGRESS',
                priority: 'URGENT',
                projectId: project.id,
                assigneeId: user.id,
            },
            {
                title: 'Build task management UI',
                description: 'Create task board with drag-and-drop',
                status: 'BACKLOG',
                priority: 'HIGH',
                projectId: project.id,
            },
            {
                title: 'Write tests',
                description: 'Unit tests for services and e2e tests for critical journeys',
                status: 'BACKLOG',
                priority: 'MEDIUM',
                projectId: project.id,
            },
        ],
    });
    console.log(`Created ${tasks.count} tasks`);
    // Create a sample comment
    const task = await prisma.task.findFirst({
        where: { projectId: project.id },
        orderBy: { createdAt: 'desc' },
    });
    if (task) {
        await prisma.comment.create({
            data: {
                content: 'Great progress on the schema design!',
                taskId: task.id,
                authorId: user.id,
            },
        });
        console.log('Created sample comment');
    }
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});
//# sourceMappingURL=seed.js.map