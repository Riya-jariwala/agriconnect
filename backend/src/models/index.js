/**
 * AgriConnect — Central Models Export
 * Import any model from this file instead of individual files
 *
 * Usage:
 *   const { User, Crop, Order } = require('../models');
 */

const User     = require('./User');
const Crop     = require('./Crop');
const Order    = require('./Order');
const Message  = require('./Message');
const Delivery = require('./Delivery');
const Payment  = require('./Payment');

module.exports = { User, Crop, Order, Message, Delivery, Payment };
