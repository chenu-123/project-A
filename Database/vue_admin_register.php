<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");


$host = "localhost";
$user = "root";
$pwd = "";
$sql_db = "s104187075_db";

$conn = @mysqli_connect($host, $user, $pwd, $sql_db);

if (!$conn) {
  echo json_encode(["success" => false, "message" => "Database connection failed"]);
  exit;
}

$first_name = $_POST['first_name'] ?? '';
$last_name = $_POST['last_name'] ?? '';
$email = $_POST['email'] ?? '';
$username = $_POST['username'] ?? '';
$password = $_POST['password'] ?? '';

$first = trim($_POST['first_name'] ?? '');
$last = trim($_POST['last_name'] ?? '');
$email = trim($_POST['email'] ?? '');
$username = trim($_POST['username'] ?? '');
$password = trim($_POST['password'] ?? '');

if ($first && $last && $email && $username && $password) {
    $hashedPassword = password_hash($password, PASSWORD_BCRYPT);

    $sql = "INSERT INTO admin_account (first_name, last_name, email, username, password)
            VALUES (?, ?, ?, ?, ?)";
    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "sssss", $first, $last, $email, $username, $hashedPassword);

    if (mysqli_stmt_execute($stmt)) {
        echo json_encode(["success" => true, "message" => "Admin Registration successful"]);
    } else {
        echo json_encode(["success" => false, "message" => "Admin Registration failed: " . mysqli_error($conn)]);
    }

    mysqli_stmt_close($stmt);
} else {
    echo json_encode(["success" => false, "message" => "All fields are required"]);
}

mysqli_close($conn);
?>