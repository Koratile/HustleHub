// Globally mock Mongoose for all tests so they don't try to connect to the real database
jest.mock('mongoose', () => {
  const actualMongoose = jest.requireActual('mongoose');
  return {
    ...actualMongoose,
    connect: jest.fn().mockResolvedValue(true),
    connection: {
      close: jest.fn().mockResolvedValue(true),
      on: jest.fn(),
    },
    model: jest.fn(() => {
      // Return a mock model with the methods your controllers use
      return {
        findOne: jest.fn().mockResolvedValue(null),
        findOneAndUpdate: jest.fn().mockResolvedValue({ attempts: 1 }),
        findById: jest.fn().mockResolvedValue(null),
        deleteOne: jest.fn().mockResolvedValue({}),
        create: jest.fn().mockResolvedValue({}),
        updateOne: jest.fn().mockResolvedValue({}),
        find: jest.fn().mockResolvedValue([]),
        countDocuments: jest.fn().mockResolvedValue(0),
        aggregate: jest.fn().mockResolvedValue([]),
      };
    }),
  };
});