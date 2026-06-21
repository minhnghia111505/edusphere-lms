package com.edusphere.payment.repository;

import com.edusphere.payment.entity.Order;
import com.edusphere.payment.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByVnpTxnRef(String vnpTxnRef);

    List<Order> findByUserIdOrderByCreatedAtDesc(Long userId);

    boolean existsByUserIdAndCourseIdAndStatus(Long userId, Long courseId, OrderStatus status);
}
