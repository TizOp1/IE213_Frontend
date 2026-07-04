import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { MovieDataService } from "../services/movies";
import Button from "react-bootstrap/Button";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import Card from "react-bootstrap/Card";
import Container from "react-bootstrap/Container";
import Image from "react-bootstrap/Image";
//import dayjs from "dayjs";
import moment from "moment";


type User = {
    name: string;
    id: string;
};

type Review = {
    _id: string;
    name: string;
    user_id: string;
    date: string;
    review?: string; 
    text?: string;
}
// Định nghĩa kiểu dữ liệu cho Movie bao gồm các trường chi tiết
type MovieType = {
    _id?: string;
    title: string;
    rated?: string;
    poster?: string;
    plot?: string;
    reviews: Review[];
};

type MovieProps = {
    user: User | null;
};

const Movie = ({ user }: MovieProps) => {
    // Lấy id của bộ phim từ đường dẫn URL
    const { id } = useParams<{ id: string }>();

    // Yêu cầu 3.1: Khởi tạo biến trạng thái movie để lưu thông tin chi tiết
    const [movie, setMovie] = useState<MovieType>({
        title: "",
        rated: "",
        poster: "",
        plot: "",
        reviews: [],
    });


    const getMovie = async (id: string) => {
        try {
            const response = await MovieDataService.get(id);
            setMovie(response.data as MovieType); // Đổ dữ liệu trả về vào state
        } catch (e) {
            console.error("Failed to fetch movie:", e);
        }
    };

    // Sử dụng useEffect để tự động gọi hàm getMovie khi id thay đổi
    useEffect(() => {
        if (!id) return;
        getMovie(id);
    }, [id]);

    const deleteReview = async (reviewId: string, index: number) => {
        if (!user) return;
        try {
            await MovieDataService.deleteReview(reviewId, user.id);
            // Cập nhật lại giao diện bằng cách lọc bỏ review vừa xoá
            setMovie((prev) => ({
                ...prev,
                reviews: prev.reviews.filter((_, i) => i !== index),
            }));
        } catch (e) {
            console.error("Failed to delete review:", e);
        }
    };

    return (
        <div className="App">
            <Container>
                <Row>
                    <Col md={4}>
                        {movie.poster ? (
                            <Image src={`${movie.poster}/150px250`} fluid alt={movie.title} />
                        ) : (
                            <div style={{ width: 150, height: 250, background: "#eee" }} />
                        )}
                    </Col>


                    <Col>
                        <Card>
                            <Card.Header as="h5">{movie.title}</Card.Header>
                            <Card.Body>
                                <Card.Text>{movie.plot ?? ""}</Card.Text>


                                {user && (
                                    <Link to={`/movies/${id}/review`} className="btn btn-primary">
                                        Add Review
                                    </Link>
                                )}
                            </Card.Body>
                        </Card>

                        <br />
                        <h2>Reviews</h2>
                        <br />
                        {(!movie.reviews || movie.reviews.length === 0) ? (
                            <p>No reviews yet.</p>
                        ) : (
                            movie.reviews.map((review, index) => (
                                <Card key={review._id} className="mb-3">
                                    <Card.Body>
                                        <h5>
                                            {review.name} reviewed on{" "}
                                            {moment(review.date).format("DD MMMM YYYY")}
                                        </h5>
                                        <p>{review.text || review.review}</p>

                                        {/* Chỉ hiển thị nút Edit và Delete khi user đang đăng nhập VÀ là người viết review này */}
                                        {user && user.id === review.user_id && (
                                            <Row>
                                                <Col>
                                                    <Link
                                                        to={`/movies/${id}/review`}
                                                        state={{ currentReview: review }}
                                                        className="btn btn-outline-primary btn-sm"
                                                    >
                                                        Edit
                                                    </Link>
                                                </Col>
                                                <Col>
                                                    <Button
                                                        variant="outline-danger"
                                                        size="sm"
                                                        onClick={() => deleteReview(review._id, index)}
                                                    >
                                                        Delete
                                                    </Button>
                                                </Col>
                                            </Row>
                                        )}
                                    </Card.Body>
                                </Card>
                            ))
                        )}



                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default Movie;