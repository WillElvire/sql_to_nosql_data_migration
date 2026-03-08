/**
 * Mongoose Checkpoint - MongoDB and Mongoose
 * Handles and manages database operations using Mongoose (Person model).
 * Comment your code before submitting.
 */

// Load environment variables from .env (MONGO_URI)
// Ensure .env has: MONGO_URI="your-uri" with no spaces around =
require('dotenv').config();

const mongoose = require('mongoose');

// -----------------------------------------------------------------------------
// Connect to MongoDB using the URI from .env
// (Assignment asked for: useNewUrlParser + useUnifiedTopology; in driver 4+ they
// are deprecated and have no effect, so we omit them to avoid console warnings.)
// -----------------------------------------------------------------------------
if (!process.env.MONGO_URI) {
  console.error('Missing MONGO_URI in .env');
  process.exit(1);
}
mongoose.connect(process.env.MONGO_URI);

mongoose.connection.on('error', function (err) {
  console.error('MongoDB connection error:', err.message);
  if (err.message && err.message.includes('ENOTFOUND')) {
    console.error('Tip: Check that your Atlas cluster hostname in MONGO_URI is correct and you have internet access.');
  }
});

// -----------------------------------------------------------------------------
// Person Schema - Mongoose basic schema types
// name: string [required], age: number, favoriteFoods: array of strings
// Using [String] for favoriteFoods so we don't need markModified() when editing.
// -----------------------------------------------------------------------------
const personSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number },
  favoriteFoods: [String]
});

// Compile the schema into a model
const Person = mongoose.model('Person', personSchema);

// -----------------------------------------------------------------------------
// Create and Save a Record of a Model
// Create a document instance with the Person constructor, then call document.save().
// In Mongoose 8+, save() returns a Promise (callbacks no longer supported); we
// use .then()/.catch() and call done(err, data) to keep the callback API.
// -----------------------------------------------------------------------------
function createAndSavePerson(done) {
  const person = new Person({
    name: 'Jane',
    age: 28,
    favoriteFoods: ['pizza', 'pasta']
  });

  person.save()
    .then(function (data) { done(null, data); })
    .catch(function (err) { done(err); });
}

// -----------------------------------------------------------------------------
// Create Many Records with model.create()
// Saves an array of people to the DB (e.g. for seeding).
// -----------------------------------------------------------------------------
function createManyPeople(arrayOfPeople, done) {
  Person.create(arrayOfPeople, function (err, data) {
    if (err) return done(err);
    done(null, data);
  });
}

// -----------------------------------------------------------------------------
// Use model.find() to search the database
// Find all people having the given name. Returns an array [Person].
// -----------------------------------------------------------------------------
function findPeopleByName(personName, done) {
  Person.find({ name: personName }, function (err, people) {
    if (err) return done(err);
    done(null, people);
  });
}

// -----------------------------------------------------------------------------
// Use model.findOne() to return a single matching document
// Find one person who has the given food in favoriteFoods. Returns one Person.
// -----------------------------------------------------------------------------
function findOneByFood(food, done) {
  Person.findOne({ favoriteFoods: food }, function (err, person) {
    if (err) return done(err);
    done(null, person);
  });
}

// -----------------------------------------------------------------------------
// Use model.findById() to search by _id
// Find the only person with the given _id.
// -----------------------------------------------------------------------------
function findPersonById(personId, done) {
  Person.findById(personId, function (err, person) {
    if (err) return done(err);
    done(null, person);
  });
}

// -----------------------------------------------------------------------------
// Classic update: find by _id, edit, then save
// Add "hamburger" to favoriteFoods and save. With [String] we don't need markModified.
// In Mongoose 8+, save() returns a Promise; we use .then()/.catch() and call done().
// -----------------------------------------------------------------------------
function findEditThenSave(personId, done) {
  Person.findById(personId, function (err, person) {
    if (err) return done(err);
    if (!person) return done(new Error('Person not found'));

    person.favoriteFoods.push('hamburger');
    person.save()
      .then(function (updatedPerson) { done(null, updatedPerson); })
      .catch(function (err) { done(err); });
  });
}

// -----------------------------------------------------------------------------
// New update using model.findOneAndUpdate()
// Find a person by name and set their age to 20.
// Pass { new: true } so the callback receives the updated document.
// -----------------------------------------------------------------------------
function findAndUpdate(personName, done) {
  Person.findOneAndUpdate(
    { name: personName },
    { age: 20 },
    { new: true },
    function (err, updatedPerson) {
      if (err) return done(err);
      done(null, updatedPerson);
    }
  );
}

// -----------------------------------------------------------------------------
// Delete one document using model.findByIdAndRemove()
// Remove the person with the given _id. Passes the removed document to the callback.
// -----------------------------------------------------------------------------
function removeById(personId, done) {
  Person.findByIdAndRemove(personId, function (err, removedPerson) {
    if (err) return done(err);
    done(null, removedPerson);
  });
}

// -----------------------------------------------------------------------------
// Delete many documents (Model.remove() / deleteMany())
// Delete all people whose name is "Mary". In modern Mongoose, use deleteMany()
// instead of deprecated remove(); both return a result object with outcome and count.
// Pass that result to done() for tests.
// -----------------------------------------------------------------------------
function removeManyPeople(done) {
  Person.deleteMany({ name: 'Mary' }, function (err, result) {
    if (err) return done(err);
    done(null, result);
  });
}

// -----------------------------------------------------------------------------
// Chain search query helpers: find burritos, sort by name, limit 2, hide age
// Chain .find(), .sort(), .limit(), .select(), then .exec(done).
// -----------------------------------------------------------------------------
function queryChain(done) {
  Person.find({ favoriteFoods: 'burritos' })
    .sort({ name: 1 })
    .limit(2)
    .select('-age')
    .exec(function (err, data) {
      if (err) return done(err);
      done(null, data);
    });
}

// Export for use in tests or other modules
module.exports = {
  Person,
  createAndSavePerson,
  createManyPeople,
  findPeopleByName,
  findOneByFood,
  findPersonById,
  findEditThenSave,
  findAndUpdate,
  removeById,
  removeManyPeople,
  queryChain
};

// -----------------------------------------------------------------------------
// Optional: run when this file is executed directly (node app.js)
// Connects to DB and runs one create-and-save example, then exits.
// -----------------------------------------------------------------------------
if (require.main === module) {
  mongoose.connection.once('open', function () {
    console.log('Connected to MongoDB');
    createAndSavePerson(function (err, data) {
      if (err) {
        console.error(err);
        process.exit(1);
      }
      console.log('Created and saved person:', data);
      process.exit(0);
    });
  });
}
