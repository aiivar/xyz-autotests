import { faker } from '@faker-js/faker';

/**
 * Test data generator using Faker.js
 */
export class TestDataGenerator {
  /**
   * Generate random customer data
   */
  static generateCustomer() {
    return {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      postCode: faker.location.zipCode('#####'),
    };
  }

  /**
   * Generate specific customer data for tests
   */
  static getTestCustomer() {
    return {
      firstName: 'Ivan',
      lastName: 'Ivanov',
      postCode: '12345',
    };
  }

  /**
   * Generate random amount for deposit/withdraw
   */
  static generateAmount(min: number = 10, max: number = 1000): number {
    return faker.number.int({ min, max });
  }

  /**
   * Generate invalid test data
   */
  static getInvalidData() {
    return {
      emptyString: '',
      negativeNumber: -50,
      stringValue: 'abc',
      specialCharacters: '!@#$%',
      veryLongString: 'a'.repeat(1000),
    };
  }

  /**
   * Get currency options
   */
  static getCurrencies(): Array<'Dollar' | 'Pound' | 'Rupee'> {
    return ['Dollar', 'Pound', 'Rupee'];
  }

  /**
   * Generate random currency
   */
  static getRandomCurrency(): 'Dollar' | 'Pound' | 'Rupee' {
    const currencies = this.getCurrencies();
    return currencies[Math.floor(Math.random() * currencies.length)];
  }
}

/**
 * Predefined test data
 */
export const TestCustomers = {
  IVAN_IVANOV: {
    firstName: 'Ivan',
    lastName: 'Ivanov',
    postCode: '12345',
  },
  JOHN_DOE: {
    firstName: 'John',
    lastName: 'Doe',
    postCode: '54321',
  },
  JANE_SMITH: {
    firstName: 'Jane',
    lastName: 'Smith',
    postCode: '67890',
  },
};

export const TestAmounts = {
  SMALL: 50,
  MEDIUM: 100,
  LARGE: 500,
  EXCEEDING: 10000,
};

