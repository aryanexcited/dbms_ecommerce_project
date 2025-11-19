"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting database seed...');
    console.log('🧹 Cleaning existing data...');
    await prisma.orderItem.deleteMany({});
    await prisma.order.deleteMany({});
    await prisma.cartItem.deleteMany({});
    await prisma.cart.deleteMany({});
    await prisma.inventory.deleteMany({});
    await prisma.product.deleteMany({});
    await prisma.store.deleteMany({});
    await prisma.user.deleteMany({ where: { role: { not: client_1.UserRole.MANAGER } } });
    await prisma.category.deleteMany({});
    console.log('✅ Database cleaned');
    const electronics = await prisma.category.upsert({ where: { name: 'Electronics' }, update: {}, create: { name: 'Electronics' } });
    const footwear = await prisma.category.upsert({ where: { name: 'Footwear' }, update: {}, create: { name: 'Footwear' } });
    const clothing = await prisma.category.upsert({ where: { name: 'Clothing' }, update: {}, create: { name: 'Clothing' } });
    const home = await prisma.category.upsert({ where: { name: 'Home' }, update: {}, create: { name: 'Home' } });
    const furniture = await prisma.category.upsert({ where: { name: 'Furniture' }, update: {}, create: { name: 'Furniture' } });
    const sports = await prisma.category.upsert({ where: { name: 'Sports' }, update: {}, create: { name: 'Sports' } });
    const health = await prisma.category.upsert({ where: { name: 'Health' }, update: {}, create: { name: 'Health' } });
    const accessories = await prisma.category.upsert({ where: { name: 'Accessories' }, update: {}, create: { name: 'Accessories' } });
    const manager = await prisma.user.upsert({
        where: { email: 'manager@test.com' },
        update: {},
        create: { email: 'manager@test.com', passwordHash: await bcrypt.hash('password123', 10), role: client_1.UserRole.MANAGER, firstName: 'John', lastName: 'Manager' }
    });
    const owner = await prisma.user.upsert({
        where: { email: 'owner@test.com' },
        update: {},
        create: { email: 'owner@test.com', passwordHash: await bcrypt.hash('password123', 10), role: client_1.UserRole.STORE_OWNER, firstName: 'Jane', lastName: 'Owner' }
    });
    const customer = await prisma.user.upsert({
        where: { email: 'customer@test.com' },
        update: {},
        create: { email: 'customer@test.com', passwordHash: await bcrypt.hash('password123', 10), role: client_1.UserRole.CUSTOMER, firstName: 'Bob', lastName: 'Customer' }
    });
    const customers = [];
    const customerData = [
        { email: 'john.smith@email.com', firstName: 'John', lastName: 'Smith' },
        { email: 'sarah.johnson@email.com', firstName: 'Sarah', lastName: 'Johnson' },
        { email: 'mike.davis@email.com', firstName: 'Mike', lastName: 'Davis' },
        { email: 'emily.brown@email.com', firstName: 'Emily', lastName: 'Brown' },
        { email: 'david.wilson@email.com', firstName: 'David', lastName: 'Wilson' },
        { email: 'lisa.garcia@email.com', firstName: 'Lisa', lastName: 'Garcia' },
        { email: 'tom.anderson@email.com', firstName: 'Tom', lastName: 'Anderson' },
        { email: 'anna.martinez@email.com', firstName: 'Anna', lastName: 'Martinez' },
        { email: 'chris.taylor@email.com', firstName: 'Chris', lastName: 'Taylor' },
        { email: 'jessica.lee@email.com', firstName: 'Jessica', lastName: 'Lee' }
    ];
    for (const data of customerData) {
        const user = await prisma.user.upsert({
            where: { email: data.email },
            update: {},
            create: { ...data, passwordHash: await bcrypt.hash('password123', 10), role: client_1.UserRole.CUSTOMER }
        });
        customers.push(user);
    }
    const store = await prisma.store.upsert({
        where: { ownerId: owner.id },
        update: {},
        create: { name: 'Tech Store', location: 'New York, NY', ownerId: owner.id }
    });
    const products = [
        { name: 'iPhone 15 Pro', category: electronics.id, price: 999.99, stock: 25 },
        { name: 'Samsung Galaxy S24', category: electronics.id, price: 899.99, stock: 30 },
        { name: 'MacBook Air M2', category: electronics.id, price: 1299.99, stock: 15 },
        { name: 'Nike Air Max', category: footwear.id, price: 129.99, stock: 50 },
        { name: 'Adidas Ultraboost', category: footwear.id, price: 149.99, stock: 40 },
        { name: 'Levis Jeans', category: clothing.id, price: 79.99, stock: 60 },
        { name: 'H&M T-Shirt', category: clothing.id, price: 19.99, stock: 100 },
        { name: 'Coffee Maker', category: home.id, price: 89.99, stock: 20 },
        { name: 'Bluetooth Headphones', category: electronics.id, price: 199.99, stock: 35 },
        { name: 'Gaming Chair', category: furniture.id, price: 299.99, stock: 12 },
        { name: 'Yoga Mat', category: sports.id, price: 39.99, stock: 45 },
        { name: 'Protein Powder', category: health.id, price: 49.99, stock: 30 },
        { name: 'Kitchen Knife Set', category: home.id, price: 119.99, stock: 18 },
        { name: 'Backpack', category: accessories.id, price: 69.99, stock: 25 },
        { name: 'Smartwatch', category: electronics.id, price: 249.99, stock: 22 },
        { name: 'Desk Lamp', category: home.id, price: 59.99, stock: 28 },
        { name: 'Running Shorts', category: clothing.id, price: 34.99, stock: 55 },
        { name: 'Water Bottle', category: sports.id, price: 24.99, stock: 40 }
    ];
    const createdProducts = [];
    for (const productData of products) {
        const product = await prisma.product.create({
            data: {
                name: productData.name,
                description: `High-quality ${productData.name.toLowerCase()}`,
                price: productData.price,
                storeId: store.id,
                categoryId: productData.category,
                isAvailable: true
            }
        });
        await prisma.inventory.create({
            data: {
                productId: product.id,
                stockQuantity: productData.stock,
                reservedQuantity: 0,
                lowStockThreshold: Math.floor(productData.stock * 0.2)
            }
        });
        createdProducts.push(product);
    }
    const orderData = [
        { customerId: customers[0].id, date: '2024-01-15', items: [{ productIdx: 0, qty: 1 }, { productIdx: 8, qty: 1 }] },
        { customerId: customers[1].id, date: '2024-01-16', items: [{ productIdx: 2, qty: 1 }, { productIdx: 13, qty: 1 }] },
        { customerId: customers[2].id, date: '2024-01-17', items: [{ productIdx: 3, qty: 2 }, { productIdx: 5, qty: 1 }] },
        { customerId: customers[0].id, date: '2024-01-18', items: [{ productIdx: 1, qty: 1 }] },
        { customerId: customers[3].id, date: '2024-01-19', items: [{ productIdx: 9, qty: 1 }, { productIdx: 10, qty: 2 }, { productIdx: 11, qty: 1 }] },
        { customerId: customers[4].id, date: '2024-01-20', items: [{ productIdx: 7, qty: 1 }, { productIdx: 12, qty: 1 }] },
        { customerId: customers[1].id, date: '2024-01-21', items: [{ productIdx: 4, qty: 1 }, { productIdx: 6, qty: 3 }] },
        { customerId: customers[5].id, date: '2024-01-22', items: [{ productIdx: 14, qty: 1 }, { productIdx: 15, qty: 2 }] },
        { customerId: customers[6].id, date: '2024-01-23', items: [{ productIdx: 0, qty: 1 }, { productIdx: 3, qty: 1 }] },
        { customerId: customers[2].id, date: '2024-01-24', items: [{ productIdx: 16, qty: 2 }, { productIdx: 17, qty: 1 }] },
        { customerId: customers[7].id, date: '2024-01-25', items: [{ productIdx: 2, qty: 1 }] },
        { customerId: customers[8].id, date: '2024-01-26', items: [{ productIdx: 8, qty: 2 }, { productIdx: 10, qty: 1 }] },
        { customerId: customers[3].id, date: '2024-01-27', items: [{ productIdx: 5, qty: 1 }, { productIdx: 6, qty: 2 }] },
        { customerId: customers[9].id, date: '2024-01-28', items: [{ productIdx: 1, qty: 1 }, { productIdx: 14, qty: 1 }] },
        { customerId: customers[4].id, date: '2024-01-29', items: [{ productIdx: 9, qty: 1 }, { productIdx: 7, qty: 1 }] }
    ];
    for (const orderInfo of orderData) {
        const totalAmount = orderInfo.items.reduce((sum, item) => sum + (createdProducts[item.productIdx].price * item.qty), 0);
        await prisma.order.create({
            data: {
                userId: orderInfo.customerId,
                storeId: store.id,
                totalAmount,
                status: 'DELIVERED',
                shippingAddress: { street: '123 Main St', city: 'New York', state: 'NY', zipCode: '10001', country: 'USA' },
                createdAt: new Date(orderInfo.date),
                items: {
                    create: orderInfo.items.map(item => ({
                        productId: createdProducts[item.productIdx].id,
                        quantity: item.qty,
                        unitPrice: createdProducts[item.productIdx].price
                    }))
                }
            }
        });
    }
    console.log('✅ Comprehensive dataset created');
    console.log('🎉 Seed completed successfully!');
}
main()
    .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map