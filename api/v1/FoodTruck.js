const router = require('express').Router();
const { ObjectId } = require('mongodb');
const { getCollection } = require('../../dbconnect');

const collectionNames = { menu: 'Menu', events: 'Events' };

const collections = {
  menu: ['name', 'description', 'price', 'image'],
  events: ['name', 'location', 'date', 'time'],
};

for (const [name, fields] of Object.entries(collections)) {
 const getItems = () => getCollection('FoodtruckAPI', collectionNames[name]);

  router.get(`/${name}`, async (_, response, next) => {
    try {
      const items = await (await getItems()).find().toArray();
      response.json({ [name]: items });
    } catch (error) {
      next(error);
    }
  });

  router.get(`/${name}/:id`, async (request, response, next) => {
    if (!ObjectId.isValid(request.params.id)) {
      return response.status(400).json({ error: 'Invalid id' });
    }

    try {
      const item = await (await getItems()).findOne({
        _id: new ObjectId(request.params.id),
      });

      if (!item) {
        return response.status(404).json({ error: 'Not found' });
      }

      response.json(item);
    } catch (error) {
      next(error);
    }
  });

  router.post(`/${name}`, async (request, response, next) => {
    const missing = fields.filter(
      (field) => request.body[field] === undefined || request.body[field] === '',
    );

    if (missing.length) {
      return response.status(400).json({ error: `Missing: ${missing.join(', ')}` });
    }

    const item = {};
    fields.forEach((field) => (item[field] = request.body[field]));
    if (item.price !== undefined) item.price = Number(item.price);

    try {
      const result = await (await getItems()).insertOne(item);
      response.status(201).json({ _id: result.insertedId, ...item });
    } catch (error) {
      next(error);
    }
  });
}

module.exports = router;