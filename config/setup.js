import AdminJS from "adminjs";
import AdminJSExpress from "@adminjs/express";
import session from "express-session";
import ConnectMongoDBSession from "connect-mongodb-session";

import Product from "../models/product.js";
import Category from "../models/category.js";
import Order from "../models/order.js";
import User from "../models/user.js";
import Transaction from "../models/transaction.js";
import OrderItem from "../models/orderItem.js";

import * as AdminJSMongoose from "@adminjs/mongoose";
import { dark, light, noSidebar } from "@adminjs/themes";

AdminJS.registerAdapter(AdminJSMongoose);

const DEFAULT_ADMIN = {
  email: "testuser@gmail.com",
  password: "test1234",
};

const authenticate = async (email, password) => {
  if (email === DEFAULT_ADMIN.email && password === DEFAULT_ADMIN.password) {
    return DEFAULT_ADMIN;
  }
  return null;
};

export const buildAdminJS = async (app) => {

  const admin = new AdminJS({
    resources: [
      { resource: Product },
      { resource: Category },

      // ✅ ADD THIS (IMPORTANT)
      { resource: OrderItem },

      // 🔥 FINAL FIXED ORDER
      {
        resource: Order,
        options: {
          properties: {
            items: {
              isVisible: false,
              isDisabled: true,
              type: "mixed", // 💥 crash fix
            },
          },
        },
      },

      { resource: User },
      { resource: Transaction },
    ],

    branding: {
      companyName: "Kart",
      withMadeWithLove: false,
    },

    defaultTheme: dark.id,
    availableThemes: [dark, light, noSidebar],
    rootPath: "/admin",
  });

  const MongoDBStore = ConnectMongoDBSession(session);

  const sessionStore = new MongoDBStore({
    uri: process.env.MONGODB_URI,
    collection: "sessions",
  });

  const adminRouter = AdminJSExpress.buildAuthenticatedRouter(
    admin,
    {
      authenticate,
      cookieName: "adminjs",
      cookiePassword: "supersecret",
    },
    null,
    {
      store: sessionStore,
      resave: false,
      saveUninitialized: false,
      secret: "supersecret",
      cookie: {
        httpOnly: true,
        secure: false,
      },
    }
  );

  app.use(admin.options.rootPath, adminRouter);
};