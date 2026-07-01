import orderRepository from '../repositories/OrderRepository.js';
import restaurantRepository from '../repositories/RestaurantRepository.js';

// Simulation Status Helper
export const updateSimulatedOrderStatus = async (order) => {
  if (!order || order.status === 'cancelled' || order.status === 'delivered') {
    return order;
  }
  
  const elapsedMs = Date.now() - new Date(order.createdAt).getTime();
  let computedStatus = order.status;
  
  // Timeline:
  // 0 - 1 minute (60,000 ms) -> preparing
  // 1 - 3 minutes (180,000 ms) -> cooking
  // 3 - 4 minutes (240,000 ms) -> out_for_delivery
  // 4 minutes onwards -> delivered
  if (elapsedMs >= 240000) {
    computedStatus = 'delivered';
  } else if (elapsedMs >= 180000) {
    computedStatus = 'out_for_delivery';
  } else if (elapsedMs >= 60000) {
    computedStatus = 'cooking';
  } else {
    computedStatus = 'preparing';
  }
  
  if (computedStatus !== order.status) {
    const updated = await orderRepository.updateStatus(order._id, computedStatus);
    return updated;
  }
  return order;
};

export const createOrder = async (req, res, next) => {
  const { restaurantId, items, totalAmount, deliveryAddress } = req.body;
  
  // Basic validation of address subdocument
  if (!deliveryAddress || !deliveryAddress.address || !deliveryAddress.city || !deliveryAddress.state || !deliveryAddress.pincode) {
    return res.status(400).json({
      success: false,
      message: 'A complete delivery address is required (including address, city, state, and pincode).'
    });
  }

  try {
    const order = await orderRepository.create({
      customerId: req.user._id,
      restaurantId,
      items,
      totalAmount,
      deliveryAddress,
      status: 'preparing' // initial stage
    });
    
    // Populate details before returning
    const populatedOrder = await orderRepository.findById(order._id);
    
    res.status(201).json({
      success: true,
      data: populatedOrder
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerOrders = async (req, res, next) => {
  try {
    const orders = await orderRepository.findByCustomer(req.user._id);
    
    // Check and update simulated tracking status for active orders
    const updatedOrders = await Promise.all(orders.map(async (o) => {
      return await updateSimulatedOrderStatus(o);
    }));

    res.json({
      success: true,
      data: updatedOrders
    });
  } catch (error) {
    next(error);
  }
};

export const getRestaurantOrders = async (req, res, next) => {
  try {
    const restaurant = await restaurantRepository.findById(req.params.restaurantId);
    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    if (restaurant.owner._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view orders for this restaurant'
      });
    }

    const orders = await orderRepository.findByRestaurant(req.params.restaurantId);
    
    // Check and update simulated tracking status for active orders
    const updatedOrders = await Promise.all(orders.map(async (o) => {
      return await updateSimulatedOrderStatus(o);
    }));

    res.json({
      success: true,
      data: updatedOrders
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  const { status } = req.body;
  try {
    const order = await orderRepository.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    const restaurant = await restaurantRepository.findById(order.restaurantId);
    if (restaurant.owner._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this order'
      });
    }

    const updatedOrder = await orderRepository.updateStatus(req.params.id, status);
    res.json({
      success: true,
      data: updatedOrder
    });
  } catch (error) {
    next(error);
  }
};
