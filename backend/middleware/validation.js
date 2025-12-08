const Joi = require('joi');

const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({ message: error.details[0].message });
    }
    next();
  };
};

const schemas = {
  register: Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    phone: Joi.string().optional()
  }),
  
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),
  
  forgotPassword: Joi.object({
    email: Joi.string().email().required()
  }),
  
  resetPassword: Joi.object({
    token: Joi.string().required(),
    password: Joi.string().min(6).required()
  }),
  
  inventoryItem: Joi.object({
    name: Joi.string().required(),
    category: Joi.string().valid('base', 'sauce', 'cheese', 'veggie', 'meat').required(),
    price: Joi.number().min(0).required(),
    stock: Joi.number().min(0).required(),
    threshold: Joi.number().min(0).required()
  })
};

module.exports = { validate, schemas };