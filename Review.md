
# Code Review (`REVIEW.md`)

## Snippet 1: React (`UserOrders`)

### Problems & Effects

1. **Missing `userId` in `useEffect` dependency array**
   * **Effect:** The fetch only runs once on initial mount. If `userId` changes while the component stays mounted, the UI displays stale orders from the previous user.
2. **No error handling, HTTP status check, or race condition cleanup**
   * **Effect:** Network errors cause unhandled promise rejections; 404/500 responses pass error objects to `setOrders` (crashing `.sort()`); rapid `userId` switches can let an older, slower request overwrite newer data.
3. **Stale closure in `setInterval` (`seconds + 1`)**
   * **Effect:** Because the effect has an empty dependency array `[]`, `seconds` is permanently captured as `0`. The timer increments to `1` and stays stuck at `1` forever.
4. **Missing interval cleanup (`clearInterval`)**
   * **Effect:** When the component unmounts, the interval continues running in the background, causing a memory leak and orphaned state updates.
5. **In-place state mutation (`orders.sort(...)`)**
   * **Effect:** `.sort()` mutates the `orders` state array directly during render instead of creating a new copy, which violates React immutability rules and can cause subtle rendering bugs.
6. **Using array index (`i`) as `key`**
   * **Effect:** Because the list is sorted dynamically, using the index as a `key` causes React to mismatch DOM nodes if orders are added, removed, or re-sorted.

### Corrected Version

```jsx
import { useState, useEffect, useMemo } from "react";

function UserOrders({ userId }) {
  const [orders, setOrders] = useState([]);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setError(null);

    fetch(`/api/users/${userId}/orders`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to fetch orders (${res.status})`);
        return res.json();
      })
      .then(setOrders)
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      });

    return () => controller.abort();
  }, [userId]);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(id);
  }, []);

  const sorted = useMemo(
    () => [...orders].sort((a, b) => b.total - a.total),
    [orders]
  );

  if (error) return <p>Error: {error}</p>;

  return (
    <>
      <p>Open for {seconds}s</p>
      <ul>
        {sorted.map((o) => (
          <li key={o._id || o.id}>
            {o.title}: ₹{o.total}
          </li>
        ))}
      </ul>
    </>
  );
}
```

---

## Snippet 2: Node.js (Express 4, Mongoose)

### Problems & Effects

1. **Missing `await` on `User.findById(req.params.id)`**
   * **Effect:** `user` is a Mongoose `Query` object (always truthy), not the document or `null`. The `if (!user)` check never triggers, so non-existent users receive `200 OK` with an empty array instead of `404 Not Found`.
2. **`async` callback inside `.forEach()`**
   * **Effect:** `.forEach()` does not wait for async promises to resolve. `res.json(orders)` executes immediately before any `Item.find()` queries finish, sending orders without their `items`.
3. **Mutating Mongoose documents directly without `.lean()`**
   * **Effect:** Mongoose documents are strict schema instances; attaching an arbitrary `order.items` property that is not defined in the `Order` schema will be stripped when serialized to JSON.
4. **N+1 database query pattern**
   * **Effect:** Issuing a separate `Item.find()` query inside a loop for every order degrades performance as a user's order count grows.
5. **Missing error handling (`try/catch`) & invalid `ObjectId` validation**
   * **Effect:** In Express 4, an unhandled async rejection (such as a malformed `req.params.id` throwing a Mongoose `CastError`) hangs the request or crashes the process instead of returning a clean `400` or `500` response.

### Corrected Version

```javascript
const mongoose = require("mongoose");

app.get("/api/users/:id/orders", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    const user = await User.findById(id).lean();
    if (!user) {
      return res.status(404).json({ error: "Not found" });
    }

    // Fetch plain JS objects with .lean() so custom properties serialize properly
    const orders = await Order.find({ userId: id }).lean();

    // Fetch all items in a single query instead of N+1 queries
    const orderIds = orders.map((order) => order._id);
    const allItems = await Item.find({ orderId: { \$in: orderIds } }).lean();

    const itemsByOrder = allItems.reduce((acc, item) => {
      const key = item.orderId.toString();
      if (!acc[key]) acc[key] = [];
      acc[key].push(item);
      return acc;
    }, {});

    const ordersWithItems = orders.map((order) => ({
      ...order,
      items: itemsByOrder[order._id.toString()] || [],
    }));

    res.json(ordersWithItems);
  } catch (err) {
    console.error("Error fetching user orders:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});
```
