<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Create Account</title>
</head>
<body>
    <h1>Create Account</h1>

    <c:if test="${not empty errorMsg}">
        <p style="color:red"><c:out value="${errorMsg}"/></p>
    </c:if>

    <form action="${pageContext.request.contextPath}/auth/register" method="post">
        <div>
            <label>Email <input type="email" name="email" required autofocus></label>
        </div>
        <div>
            <label>Username <input type="text" name="username" required></label>
        </div>
        <div>
            <label>Password (8+ characters) <input type="password" name="password" minlength="8" required></label>
        </div>
        <button type="submit">Sign Up</button>
    </form>

    <p>Already have an account? <a href="${pageContext.request.contextPath}/auth/login">Log in</a></p>
</body>
</html>
