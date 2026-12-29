// Runs only against a throwaway MongoDB: MONGODB_TEST_URI=mongodb://127.0.0.1:27018/some_test_db
import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

const uri = process.env.MONGODB_TEST_URI;
const skip =
  !uri || !/^mongodb:\/\/(127\.0\.0\.1|localhost)[:/]/.test(uri)
    ? "set MONGODB_TEST_URI to a LOCAL throwaway mongod"
    : false;
const evil = {
  type: "doc",
  content: [{ type: "image", attrs: { src: "javascript:alert(1)" } }],
};

test(
  "Model middleware: guards reject and derived fields are filled",
  { skip },
  async (t) => {
    const { Writing } = await import("../src/models/writings.model.js");
    const { default: Order } =
      await import("../src/models/order.model.js").then((m) => ({
        default: m.Order || m.default,
      }));
    // A database of its own, so it cannot collide with the other model tests running in parallel.
    await mongoose.connect(uri, { dbName: "model_hooks_test" });
    t.after(async () => {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    });

    const bad = {
      category: "poem",
      language: "Tamil",
      status: "draft",
      title: "x",
      slug: "x",
      contentFormat: "tiptap",
      content: evil,
    };
    await assert.rejects(
      Writing.insertMany([bad], { lean: true }),
      /Invalid structured content/,
    );
    assert.equal(await Writing.countDocuments(), 0);

    const w = await Writing.create({
      category: "poem",
      language: "Tamil",
      status: "published",
      title: "ஒன்று",
      body: "அ ஆ இ",
    });
    assert.ok(w.shortCode);
    assert.equal(w.wordCount, 3);
    assert.ok(w.publishedAt);

    for (const run of [
      () => Writing.updateMany({ _id: w._id }, { content: evil }),
      () => Writing.replaceOne({ _id: w._id }, { title: "y", content: evil }),
      () =>
        Writing.findOneAndReplace(
          { _id: w._id },
          { title: "y", content: evil },
        ),
      () => Writing.findByIdAndUpdate(w._id, { content: evil }),
    ])
      await assert.rejects(run(), /Invalid structured content/);
    await assert.rejects(
      Writing.updateOne({ _id: w._id }, [{ $set: { body: "z" } }], {
        updatePipeline: true,
      }),
      /Pipeline updates are not allowed/,
    );
    assert.equal((await Writing.findById(w._id).lean()).body, "அ ஆ இ");

    const before = new Date(0);
    const order = new Order({ updatedAt: before });
    await order.save({ validateBeforeSave: false });
    assert.ok(order.updatedAt > before);
  },
);
